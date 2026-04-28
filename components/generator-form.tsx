"use client"

import { useState, useEffect } from "react"

interface FieldOption {
  value: string
  label: string
}

interface Field {
  id?: number
  input_label: string
  input_label_default?: string
  input_placeholder?: string
  input_placeholder_default?: string
  input_name: string
  type: string
  value?: string
  required?: boolean
  regular_expression?: string
  options?: FieldOption[] | string[]
  // Legacy support
  name?: string
  label?: string
  placeholder?: string
  default?: string
}

interface Step {
  id?: number
  name: string
  fields: Field[]
}

interface GeneratorFormProps {
  generatorId: string
  generatorName: string
  fields?: Field[]
  steps?: Step[]
  defaultPreview?: string // Imagem de preview padrão do gerador
}

export function GeneratorForm({ generatorId, generatorName, fields, steps, defaultPreview }: GeneratorFormProps) {
  const [activeStep, setActiveStep] = useState(0)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [images, setImages] = useState<Record<string, string>>({})
  const [preview, setPreview] = useState<string | null>(defaultPreview || null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [taskId, setTaskId] = useState<string | null>(null)
  const [generationStatus, setGenerationStatus] = useState<"idle" | "added" | "started" | "restart" | "end" | "error">("idle")

  // Converter fields para steps se não houver steps definidos
  const formSteps: Step[] = steps && steps.length > 0 
    ? steps 
    : fields && fields.length > 0 
      ? [{ name: "Step 1", fields }] 
      : [{ name: "Step 1", fields: [] }]

  // Todos os campos de todas as etapas
  const allFields = formSteps.flatMap(step => step.fields)

  // Helper para obter nome do campo (suporta API e legacy)
  const getFieldName = (field: Field) => field.input_name || field.name || ''
  const getFieldLabel = (field: Field) => field.input_label || field.input_label_default || field.label || ''
  const getFieldPlaceholder = (field: Field) => field.input_placeholder || field.input_placeholder_default || field.placeholder || ''
  const getFieldDefault = (field: Field) => field.value || field.default || ''

  // Inicializar formData com valores default
  useEffect(() => {
    const initialData: Record<string, string> = {}
    allFields.forEach(field => {
      const defaultValue = getFieldDefault(field)
      const fieldName = getFieldName(field)
      if (defaultValue && fieldName) {
        initialData[fieldName] = defaultValue
      }
    })
    setFormData(prev => ({ ...initialData, ...prev }))
  }, [])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleFileUpload = async (field: string, file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setImages((prev) => ({ ...prev, [field]: result }))
    }
    reader.readAsDataURL(file)
  }

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    setGenerationStatus("idle")

    try {
      const payload = {
        generatorUrl: `https://verif.tools/${generatorId}/`,
        userData: {
          login: formData.login || "",
          password: formData.password || "",
        },
        documentData: Object.fromEntries(
          Object.entries(formData).filter(([key]) => !key.startsWith("image") && key !== "login" && key !== "password"),
        ),
        images: images,
      }

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to generate document")
      }

      if (result.status === "SUCCESS") {
        setTaskId(result.task_id)
        setGenerationStatus("added")
      } else if (result.status === "FAIL") {
        setError(result.reason || "Generation failed")
        setLoading(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate document")
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!preview) return
    try {
      const response = await fetch(preview)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${generatorId}_${Date.now()}.jpg`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch {
      setError("Failed to download document")
    }
  }

  // Poll for generation status
  useEffect(() => {
    if (!taskId || generationStatus === "end" || generationStatus === "error") return

    const pollResult = async () => {
      try {
        const response = await fetch(`/api/generate/status?taskId=${taskId}`)
        const result = await response.json()

        if (result.status === "END") {
          setGenerationStatus("end")
          // Verificar múltiplos campos possíveis para a imagem de preview
          const previewUrl = result.image_preview || result.preview || result.image || result.result || result.url || result.link
          if (previewUrl) {
            setPreview(previewUrl)
          }
          setLoading(false)
        } else if (result.status === "ADDED") {
          setGenerationStatus("added")
        } else if (result.status === "STARTED") {
          setGenerationStatus("started")
        } else if (result.status === "RESTART") {
          setGenerationStatus("restart")
        } else if (["MRZ_ERROR", "SERVER_ERROR", "NOT_QUEUE"].includes(result.status)) {
          setGenerationStatus("error")
          setError(result.status)
          setLoading(false)
        }
      } catch {
        setGenerationStatus("error")
        setError("Error checking status")
        setLoading(false)
      }
    }

    const timer = setTimeout(pollResult, 3000)
    return () => clearTimeout(timer)
  }, [taskId, generationStatus])

  const normalizeOptions = (options?: FieldOption[] | string[]): FieldOption[] => {
    if (!options) return []
    return options.map(opt => typeof opt === 'string' ? { value: opt, label: opt } : opt)
  }

  const renderField = (field: Field) => {
    const fieldType = field.type.toLowerCase()
    const fieldName = getFieldName(field)
    const fieldLabel = getFieldLabel(field)
    const fieldPlaceholder = getFieldPlaceholder(field)

    if (fieldType === "file" || fieldType === "image" || fieldLabel.toLowerCase().includes("signature")) {
      const defaultSignature = field.default || field.placeholder || ""
      const currentImage = images[fieldName] || defaultSignature
      return (
        <div className="signature">
          <div className="signature__preview">
            <div className="drop-overlay"><span>Drop file</span></div>
            {currentImage ? (
              <img alt="Signature" width="140" src={currentImage} />
            ) : (
              <div className="signature__placeholder">No signature</div>
            )}
          </div>
          <input
            id={fieldName}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFileUpload(fieldName, file)
            }}
          />
          <div className="signature__trigger">
            <button
              type="button"
              className="button outlined outlined--green button--md"
              aria-label="Upload signature"
              onClick={() => document.getElementById(fieldName)?.click()}
            >
              <svg width="80" height="28" viewBox="0 0 80 29" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g fill="#000">
                  <path fillRule="evenodd" clipRule="evenodd" d="M66.066 11.437a2.803 2.803 0 0 0-.29 2.066l.728 2.958-1.535.285-.165.029-.006.001a14.67 14.67 0 0 0-.42.078l-.018.004c-3.947.742-12.115 2.277-13.704-1.713a2.64 2.64 0 0 1-.089-.273c1.447-.893 3.272-2.2 3.628-3.68.1-.425.045-.817-.156-1.122a1.28 1.28 0 0 0-.857-.545c-.49-.087-1.046.077-1.613.469-1.124.795-2.037 2.254-2.248 3.637a6.144 6.144 0 0 0-.036.239l-.036.307-.006.053c-3.306 1.916-4.708 1.982-5.253 1.851a.232.232 0 0 1-.05-.019c-.012-.005-.017-.008-.017-.003a.305.305 0 0 1 0-.174c.055-.196.278-.544.5-.882l.005-.005c.51-.793 1.041-1.619.708-2.238a.759.759 0 0 0-.5-.37c-.925-.218-2.45.62-4.842 2.025-1.069.632-2.181 1.274-3.06 1.655-.891.381-1.225.349-1.347.294.01-.298.288-.743.53-1.13l.015-.024c.423-.664.89-1.416.445-2.026l-.056-.076-.089-.043c-.5-.229-1.09-.022-1.368.087a1.23 1.23 0 0 1-.08.029l-.01.003-.089.033c.056-.305.056-.62-.066-.936-.156-.393-.479-.708-.913-.893-.668-.284-2.026-.338-3.728-.392-.074 0-.145-.003-.214-.005l-.02-.001a5.237 5.237 0 0 0-.2-.005c1.88-2.244 3.873-4.933 3.74-6.12a.822.822 0 0 0-.346-.61c-.256-.185-.534-.174-.734-.163h-.078l-.067.032c-1.443.647-3.367 3.397-4.788 5.428l-.374.534c-.21.298-.4.566-.57.79a36.01 36.01 0 0 0-1.081-.032 61.55 61.55 0 0 0-3.537.064c-7.223.338-12.32 2.026-16.038 5.315-1.691 1.503-3.728 3.844-3.85 6.49 0 .033-.003.066-.005.098l-.002.024a1.512 1.512 0 0 0-.005.107v.228c0 .04.003.08.006.118.003.035.006.069.006.1.005.036.007.072.01.107.003.04.006.076.012.111v.006c.011.074.022.148.033.212.006.04.015.077.024.114v.003c.008.033.015.065.02.1.012.04.02.076.029.112.008.034.016.07.027.106l.034.11.033.108.041.11a2.461 2.461 0 0 1 .063.166c.019.046.041.095.063.138l.1.196c.01.02.02.039.032.058l.022.036c.02.034.04.068.057.102.015.022.03.044.044.065l.045.065.078.109.067.087.078.098.078.09.089.098.1.098.1.098.111.098.334.272c.122.098.256.185.389.284.145.098.29.185.445.272.167.098.334.185.512.272l.289.142c.096.044.2.087.312.13.045.022.095.044.15.065.056.019.117.04.184.065.2.076.4.141.612.206.211.066.434.12.656.175.234.054.468.109.712.152.245.044.5.087.757.12.267.032.534.064.812.086.29.022.579.044.88.055.3.01.6.022.912.022.178 0 .356-.004.534-.01.178-.005.356-.011.534-.022.189-.01.378-.022.567-.043l.278-.022c.09-.011.178-.022.267-.033.19-.022.378-.054.568-.087a8.59 8.59 0 0 0 .545-.109c.178-.043.356-.087.534-.141.178-.055.345-.12.523-.186a6.27 6.27 0 0 0 .49-.207c.155-.076.311-.163.467-.25.144-.086.289-.174.422-.272.134-.098.267-.196.39-.305.122-.109.233-.218.344-.338.112-.12.212-.25.312-.38.09-.131.178-.261.256-.403.078-.14.145-.283.211-.435.056-.152.111-.305.156-.468.044-.163.078-.327.1-.5.022-.176.033-.35.033-.536 0-.185-.011-.36-.033-.534a3.13 3.13 0 0 0-.1-.5 3.56 3.56 0 0 0-.156-.468 3.33 3.33 0 0 0-.211-.435 3.438 3.438 0 0 0-.256-.402c-.1-.13-.2-.26-.312-.38a3.99 3.99 0 0 0-.345-.338 4.364 4.364 0 0 0-.389-.305 4.755 4.755 0 0 0-.422-.272 5.148 5.148 0 0 0-.468-.25 5.576 5.576 0 0 0-.489-.206 6.153 6.153 0 0 0-.523-.186 6.622 6.622 0 0 0-.534-.141 7.06 7.06 0 0 0-.545-.109c-.19-.033-.378-.065-.567-.087l-.267-.032-.278-.022c-.19-.022-.378-.033-.567-.044-.178-.01-.356-.016-.534-.021-.178-.006-.356-.011-.534-.011-.312 0-.612.01-.912.022-.301.01-.59.033-.88.054a13.36 13.36 0 0 0-.812.087c-.256.033-.512.076-.757.12a10.4 10.4 0 0 0-.712.152c-.222.054-.445.109-.656.174a8.133 8.133 0 0 0-.612.207l-.184.065c-.055.021-.105.043-.15.065-.112.043-.216.086-.312.13l-.29.142c-.177.087-.344.174-.511.272-.156.087-.3.174-.445.272-.133.099-.267.186-.39.284l-.333.272-.111.098-.1.098-.1.098-.09.098-.077.09-.078.098-.067.087-.078.109-.045.065c-.015.021-.03.044-.044.065-.018.034-.038.068-.057.102l-.022.036a1.22 1.22 0 0 1-.032.058l-.1.196c-.022.043-.044.092-.063.138a2.461 2.461 0 0 0-.063.166l-.04.11-.034.108-.034.11c-.01.036-.019.072-.027.106a1.38 1.38 0 0 1-.03.112c-.004.035-.01.067-.019.1v.003c-.01.037-.018.074-.024.114-.01.064-.022.138-.033.212v.006c-.006.035-.009.072-.012.111-.003.035-.005.071-.01.107 0 .031-.003.065-.006.1-.003.039-.006.078-.006.118v.228c0 .036.002.072.005.107l.002.024c.002.032.005.065.005.098.122 2.646 2.16 4.987 3.85 6.49 3.718 3.289 8.815 4.977 16.038 5.315a61.55 61.55 0 0 0 3.537.064c.364-.006.727-.017 1.081-.032.17-.224.36-.492.57-.79l.374-.534c1.421-2.031 3.345-4.781 4.788-5.428l.067-.032h.078c.2-.011.478-.022.734.163.19.142.312.36.346.61.133 1.187-1.86 3.876-3.74 6.12l.02.001c.069.002.14.005.214.005 1.702.054 3.06.108 3.728.392.434.185.757.5.913.893.122.316.122.63.066.936l.089-.033.01-.003a1.23 1.23 0 0 0 .08-.03c.278-.108.868-.315 1.368-.086l.089.043.056.076c.445.61-.022 1.362-.445 2.026l-.015.024c-.242.387-.52.832-.53 1.13.122.055.456.087 1.347-.294.879-.381 1.991-1.023 3.06-1.655 2.392-1.405 3.917-2.243 4.842-2.025.2.054.39.185.5.37.333.619-.197 1.445-.708 2.238l-.005.005c-.222.338-.445.686-.5.882a.305.305 0 0 0 0 .174c0-.005.005-.002.017.003.015.007.032.013.05.019.545.13 1.947.065 5.253-1.851l.006-.053.036-.307c.012-.083.024-.163.036-.24.211-1.382 1.124-2.841 2.248-3.636.567-.392 1.124-.556 1.613-.469.367.065.668.262.857.545.2.305.256.697.156 1.122-.356 1.48-2.181 2.787-3.628 3.68.025.092.055.184.089.273 1.589 3.99 9.757 2.455 13.704 1.713l.018-.004c.14-.026.28-.052.42-.078l.006-.001.165-.03 1.535-.284-.728-2.958a2.803 2.803 0 0 1 .29-2.066" />
                </g>
              </svg>
            </button>
          </div>
        </div>
      )
    }

    if (fieldType === "select" || fieldType === "dropdown") {
      const options = normalizeOptions(field.options)
      return (
        <select
          id={fieldName}
          value={formData[fieldName] || ""}
          onChange={(e) => handleInputChange(fieldName, e.target.value)}
          className="form-select"
        >
          <option value="">Select {fieldLabel.toLowerCase()}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )
    }

    if (fieldType === "textarea") {
      return (
        <textarea
          id={fieldName}
          value={formData[fieldName] || ""}
          onChange={(e) => handleInputChange(fieldName, e.target.value)}
          placeholder={fieldPlaceholder}
          className="form-textarea"
          rows={4}
        />
      )
    }

    return (
      <input
        id={fieldName}
        type={fieldType === "number" ? "number" : "text"}
        value={formData[fieldName] || ""}
        onChange={(e) => handleInputChange(fieldName, e.target.value)}
        placeholder={fieldPlaceholder}
        className="form-input"
      />
    )
  }

  const currentStepFields = formSteps[activeStep]?.fields || []
  const isLastStep = activeStep === formSteps.length - 1
  const hasMultipleSteps = formSteps.length > 1

  return (
    <>
      {/* Form Section - vai na coluna esquerda */}
      <section className="generator-page__top-generator">
        {/* Steps tabs - só aparece no desktop quando há múltiplos steps */}
        {hasMultipleSteps && (
          <div className="generator-page__top-generator__steps">
            {formSteps.map((step, index) => (
              <div
                key={index}
                className={`step els${formSteps.length}${index === activeStep ? " active" : ""}`}
                onClick={() => setActiveStep(index)}
              >
                <span className="step-title">Step {index + 1}</span>
              </div>
            ))}
          </div>
        )}

        {/* Form content */}
        <div className="generator-page__top-generator__form">
          <form className="form">
            {error && <div className="generator-form-error">{error}</div>}

            {loading && generationStatus !== "idle" && (
              <div className="generator-form-status">
                {generationStatus === "added" && "Document added to queue..."}
                {generationStatus === "started" && "Generating document..."}
                {generationStatus === "restart" && "Restarting generation..."}
              </div>
            )}

            {/* Desktop: mostra apenas step atual */}
            <div className="wrapper is-active desktop-only">
              <h2 className="title">Input fields</h2>
              {currentStepFields.map((field) => {
                const fieldName = getFieldName(field)
                const fieldLabel = getFieldLabel(field)
                const fieldType = field.type?.toLowerCase() || "text"
                return (
                  <div key={fieldName} className={`form-field is-${fieldType}`}>
                    <div className="field-wrapper">
                      <label className="label" htmlFor={fieldName}>
                        {field.required && <span className="red">*</span>}
                        {" "}{fieldLabel}
                      </label>
                      {renderField(field)}
                    </div>
                  </div>
                )
              })}

              {/* Desktop: Generate só aparece no último step */}
              {isLastStep && (
                <div className="generator-form-actions">
                  <button
                    type="submit"
                    className="button green generator-button form-submit"
                    disabled={loading}
                    onClick={handleGenerate}
                  >
                    {loading ? "Generating..." : "Generate"}
                  </button>
                </div>
              )}
            </div>

            {/* Mobile: mostra todos os campos de todos os steps */}
            <div className="wrapper is-active mobile-only">
              <h2 className="title">Input fields</h2>
              {allFields.map((field) => {
                const fieldName = getFieldName(field)
                const fieldLabel = getFieldLabel(field)
                const fieldType = field.type?.toLowerCase() || "text"
                return (
                  <div key={fieldName} className={`form-field is-${fieldType}`}>
                    <div className="field-wrapper">
                      <label className="label" htmlFor={fieldName}>
                        {field.required && <span className="red">*</span>}
                        {" "}{fieldLabel}
                      </label>
                      {renderField(field)}
                    </div>
                  </div>
                )
              })}

              {/* Mobile: só botão Generate no final */}
              <div className="generator-form-actions">
                <button
                  type="submit"
                  className="button green generator-button form-submit"
                  disabled={loading}
                  onClick={handleGenerate}
                >
                  {loading ? "Generating..." : "Generate"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Result Section - grid-area: 1/2/4/3 */}
      <div className="generator-page__top-result">
        <div>
          <h2>Result:</h2>
          {preview ? (
            <img src={preview} alt="Generated document" className="image" />
          ) : (
            <div className="generator-result-placeholder">
              {loading ? "Generating..." : "Preview will appear here"}
            </div>
          )}
          {preview && (
            <button
              type="button"
              className="generator-download-btn"
              onClick={handleDownload}
            >
              Download
            </button>
          )}
        </div>
      </div>
    </>
  )
}
