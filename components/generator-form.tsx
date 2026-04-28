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
                  <path fillRule="evenodd" clipRule="evenodd" d="M66.066 11.437a2.803 2.803 0 0 0-.29 2.066l.728 2.958-1.535.285-.165.029-.006.001a14.67 14.67 0 0 0-.42.078l-.018.004c-3.947.742-12.115 2.277-13.704-1.713a2.64 2.64 0 0 1-.089-.273c1.447-.893 3.272-2.2 3.628-3.68.1-.425.045-.817-.156-1.122a1.28 1.28 0 0 0-.857-.545c-.49-.087-1.046.077-1.613.469-1.124.795-2.037 2.254-2.248 3.637a6.144 6.144 0 0 0-.036.239l-.036.307-.006.053c-3.306 1.916-4.708 1.982-5.253 1.851a.232.232 0 0 1-.05-.019c-.012-.005-.017-.008-.017-.003a.305.305 0 0 1 0-.174c.055-.196.278-.544.5-.882l.005-.005c.51-.793 1.041-1.619.708-2.238a.759.759 0 0 0-.5-.37c-.925-.218-2.45.62-4.842 2.025-1.069.632-2.181 1.274-3.06 1.655-.891.381-1.225.349-1.347.294.01-.298.288-.743.53-1.13l.015-.024c.423-.664.89-1.416.445-2.026l-.056-.076-.089-.043c-.5-.229-1.09-.022-1.368.087a1.23 1.23 0 0 1-.08.029l-.01.003-.089.033c.056-.305.056-.62-.066-.936-.156-.393-.479-.708-.913-.893-.668-.284-2.026-.338-3.728-.392-.074 0-.145-.003-.214-.005l-.02-.001a5.237 5.237 0 0 0-.2-.005c1.88-2.244 3.873-4.933 3.74-6.12a.822.822 0 0 0-.346-.61c-.256-.185-.534-.174-.734-.163h-.078l-.067.032c-1.443.647-3.367 3.397-4.788 5.428l-.374.534c-.21.298-.4.566-.57.79a36.01 36.01 0 0 0-1.081-.032 61.55 61.55 0 0 0-3.537.064c-7.223.338-12.32 2.026-16.038 5.315-1.691 1.503-3.728 3.844-3.85 6.49 0 .033-.003.066-.005.098l-.002.024a1.512 1.512 0 0 0-.005.107v.228c0 .04.003.08.006.118.003.035.006.069.006.1.005.036.007.072.01.107.003.04.006.076.012.111v.006c.011.074.022.148.033.212.006.04.015.077.024.114v.003c.008.033.015.065.02.1.012.04.02.076.029.112.008.034.016.07.027.106l.034.11.033.108.041.11a2.461 2.461 0 0 1 .063.166c.019.046.041.095.063.138l.1.196c.01.02.02.039.032.058l.022.036c.02.034.04.068.057.102.015.022.03.044.044.065l.045.065.078.109.067.087.078.098.078.09.089.098.1.098.1.098.111.098.334.272c.122.098.256.185.389.284.145.098.29.185.445.272.167.098.334.185.512.272l.289.142c.096.044.2.087.312.13.045.022.095.044.15.065.056.019.117.04.184.065.2.076.4.141.612.206.211.066.434.12.656.175.234.054.468.109.712.152.245.044.5.087.757.12.267.032.534.064.812.086.29.022.579.044.88.055.3.01.6.022.912.022.79 0 1.558-.033 2.292-.098h.011c.167-.022.334-.044.49-.065.156-.022.312-.055.468-.087l.022-.006.445-.109.022-.005c.145-.044.29-.087.434-.13.145-.055.278-.11.423-.175.133-.066.267-.131.389-.207.134-.076.256-.163.378-.25.123-.086.234-.185.345-.283a3.82 3.82 0 0 0 .312-.317c.1-.12.189-.24.267-.36a2.64 2.64 0 0 0 .211-.392c.056-.142.111-.283.145-.436.033-.141.055-.294.066-.446a2.31 2.31 0 0 0-.022-.489 2.085 2.085 0 0 0-.123-.446 2.265 2.265 0 0 0-.2-.402 2.557 2.557 0 0 0-.278-.37 2.926 2.926 0 0 0-.356-.326 3.36 3.36 0 0 0-.4-.272 3.863 3.863 0 0 0-.456-.218 4.425 4.425 0 0 0-.5-.163 5.059 5.059 0 0 0-.534-.12 5.812 5.812 0 0 0-.556-.075 6.648 6.648 0 0 0-.578-.033c-.2-.01-.4-.01-.6-.01-.434 0-.857.01-1.269.043-.1.012-.2.022-.3.033-.1.01-.2.022-.3.044-.2.022-.4.054-.59.087-.189.032-.378.076-.556.12-.178.043-.356.097-.523.152-.167.054-.334.12-.49.185-.155.065-.3.141-.444.218a4.67 4.67 0 0 0-.39.25c-.122.087-.233.185-.344.283-.111.098-.212.207-.3.316a2.99 2.99 0 0 0-.257.36c-.078.131-.145.262-.2.393-.055.13-.1.272-.133.413a2.483 2.483 0 0 0-.067.446c-.011.163-.011.327 0 .49.011.163.033.316.067.468.044.153.089.295.144.436.067.142.145.273.223.403.089.13.189.262.3.382.111.12.234.24.367.349.133.109.278.207.433.305.156.098.323.185.501.261.178.076.367.153.556.218.2.066.4.12.612.163.211.044.434.087.656.12.222.032.456.054.69.065.233.01.467.021.7.021.278 0 .556-.01.823-.032.267-.022.534-.055.79-.098.256-.044.5-.098.745-.164.245-.065.478-.141.712-.228.222-.087.445-.185.656-.294.211-.11.411-.229.6-.36.19-.13.368-.272.534-.424.167-.153.323-.316.467-.49.145-.174.278-.36.39-.556.1-.175.188-.36.266-.556l.006-.011.006-.022.005-.011c3.306-1.916 4.708-1.982 5.253-1.851.018.006.035.012.05.019.012.005.017.008.017.003a.305.305 0 0 0 0 .174c-.055.196-.278.544-.5.882l-.005.005c-.51.793-1.041 1.619-.708 2.238.111.185.29.316.5.37.925.218 2.45-.62 4.842-2.025 1.069-.632 2.181-1.274 3.06-1.655.891-.381 1.225-.349 1.347-.294-.01.298-.288.743-.53 1.13l-.015.024c-.423.664-.89 1.416-.445 2.026l.056.076.089.043c.5.229 1.09.022 1.368-.087a1.23 1.23 0 0 0 .08-.029l.01-.003.089-.033c-.056.305-.056.62.066.936.156.393.479.708.913.893.668.284 2.026.338 3.728.392.074 0 .145.003.214.005l.02.001c.067.002.134.004.2.005-1.88 2.244-3.873 4.933-3.74 6.12.034.25.156.468.346.61.256.185.534.174.734.163h.078l.067-.032c1.443-.647 3.367-3.397 4.788-5.428l.374-.534c.21-.298.4-.566.57-.79.354.015.717.026 1.081.032a61.55 61.55 0 0 0 3.537-.064c7.223-.338 12.32-2.026 16.038-5.315 1.691-1.503 3.728-3.844 3.85-6.49 0-.033.003-.066.005-.098l.002-.024a1.512 1.512 0 0 0 .005-.107v-.228c0-.04-.003-.08-.006-.118a1.476 1.476 0 0 1-.006-.1c-.005-.036-.007-.072-.01-.107a1.608 1.608 0 0 1-.012-.111v-.006a3.056 3.056 0 0 0-.033-.212 1.256 1.256 0 0 1-.024-.114v-.003c-.008-.033-.015-.065-.02-.1a1.426 1.426 0 0 1-.029-.112 1.241 1.241 0 0 1-.027-.106l-.034-.11-.033-.108-.041-.11a2.461 2.461 0 0 0-.063-.166 1.488 1.488 0 0 0-.063-.138l-.1-.196a.882.882 0 0 0-.032-.058l-.022-.036a1.476 1.476 0 0 1-.057-.102c-.015-.022-.03-.044-.044-.065l-.045-.065-.078-.109-.067-.087-.078-.098-.078-.09-.089-.098-.1-.098-.1-.098-.111-.098-.334-.272a5.864 5.864 0 0 0-.389-.284 5.217 5.217 0 0 0-.445-.272 5.797 5.797 0 0 0-.512-.272l-.289-.142a5.007 5.007 0 0 0-.312-.13c-.045-.022-.095-.044-.15-.065a2.988 2.988 0 0 1-.184-.065 8.133 8.133 0 0 0-.612-.206 8.876 8.876 0 0 0-.656-.175 10.4 10.4 0 0 0-.712-.152 12.031 12.031 0 0 0-.757-.12 13.36 13.36 0 0 0-.812-.086 15.67 15.67 0 0 0-.88-.055 18.58 18.58 0 0 0-.912-.022c-.79 0-1.558.033-2.292.098h-.011c-.167.022-.334.044-.49.065-.156.022-.312.055-.468.087l-.022.006-.445.109-.022.005a6.54 6.54 0 0 0-.434.13c-.145.055-.278.11-.423.175a4.143 4.143 0 0 0-.389.207c-.134.076-.256.163-.378.25a3.68 3.68 0 0 0-.345.283 3.336 3.336 0 0 0-.312.317c-.1.12-.189.24-.267.36a2.64 2.64 0 0 0-.211.392c-.056.142-.111.283-.145.436a2.318 2.318 0 0 0-.066.446c-.011.163-.011.327.022.489.022.152.067.305.123.446.055.142.122.272.2.402.078.131.178.25.278.37.1.12.222.229.356.327.122.098.256.185.4.272.145.076.3.152.456.218.156.065.323.12.5.163.178.044.356.087.534.12.178.032.367.054.556.075.19.022.378.033.578.033.2.01.4.01.6.01.434 0 .857-.01 1.269-.043.1-.012.2-.022.3-.033.1-.01.2-.022.3-.044.2-.022.4-.054.59-.087.189-.032.378-.076.556-.12.178-.043.356-.097.523-.152.167-.054.334-.12.49-.185.155-.065.3-.141.444-.218a4.67 4.67 0 0 0 .39-.25c.122-.087.233-.185.344-.283.111-.098.212-.207.3-.316a2.99 2.99 0 0 0 .257-.36c.078-.131.145-.262.2-.393.055-.13.1-.272.133-.413.034-.152.056-.305.067-.446.011-.163.011-.327 0-.49a2.563 2.563 0 0 0-.067-.468 2.587 2.587 0 0 0-.144-.436 2.688 2.688 0 0 0-.223-.403 3.085 3.085 0 0 0-.3-.382 3.548 3.548 0 0 0-.367-.349 4.024 4.024 0 0 0-.433-.305 4.576 4.576 0 0 0-.501-.261 5.183 5.183 0 0 0-.556-.218 5.862 5.862 0 0 0-.612-.163 6.614 6.614 0 0 0-.656-.12 7.33 7.33 0 0 0-.69-.065 8.255 8.255 0 0 0-.7-.021c-.278 0-.556.01-.823.032-.267.022-.534.055-.79.098-.256.044-.5.098-.745.164-.245.065-.478.141-.712.228a6.536 6.536 0 0 0-.656.294c-.211.11-.411.229-.6.36-.19.13-.368.272-.534.424a5.247 5.247 0 0 0-.467.49 4.75 4.75 0 0 0-.39.556c-.1.175-.188.36-.266.556l-.006.011-.006.022-.005.011c.025.092.055.184.089.273 1.589 3.99 9.757 2.455 13.704 1.713l.018-.004c.14-.026.28-.052.42-.078l.006-.001.165-.03 1.535-.284-.728-2.958a2.803 2.803 0 0 1 .29-2.066Z" />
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
