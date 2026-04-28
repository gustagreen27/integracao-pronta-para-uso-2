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
                  <path fillRule="evenodd" clipRule="evenodd" d="M66.066 11.437a2.803 2.803 0 0 0-.29 2.066l.728 2.958-1.535.285-.165.029-.006.001a14.67 14.67 0 0 0-.42.078l-.018.004c-3.947.742-12.115 2.277-13.704-1.713a2.64 2.64 0 0 1-.089-.273c1.447-.893 3.272-2.2 3.628-3.68.1-.425.045-.817-.156-1.122a1.28 1.28 0 0 0-.857-.545c-.49-.087-1.046.077-1.613.469-1.124.795-2.037 2.254-2.248 3.637a6.144 6.144 0 0 0-.036.239l-.036.307-.006.053c-3.306 1.916-4.708 1.982-5.253 1.851a.232.232 0 0 1-.05-.019c-.012-.005-.017-.008-.017-.003a.305.305 0 0 1 0-.174c.055-.196.278-.544.5-.882l.005-.005c.51-.793 1.041-1.619.708-2.238a.759.759 0 0 0-.5-.37c-.925-.218-2.45.62-4.842 2.025-1.069.632-2.181 1.274-3.06 1.655-.891.381-1.225.349-1.347.294.01-.298.288-.743.53-1.13l.015-.024c.423-.664.89-1.416.445-2.026l-.056-.076-.089-.043c-.5-.229-1.09-.022-1.368.087a1.23 1.23 0 0 1-.08.029l-.01.003-.089.033c.056-.305.056-.62-.066-.936-.156-.393-.479-.708-.913-.893-.668-.284-2.026-.338-3.728-.392-.074 0-.145-.003-.214-.005l-.02-.001a5.237 5.237 0 0 0-.2-.005c1.88-2.244 3.873-4.933 3.74-6.12a.822.822 0 0 0-.346-.61c-.256-.185-.534-.174-.734-.163h-.078l-.067.032c-1.443.647-3.367 3.397-4.788 5.428l-.374.534c-.21.298-.4.566-.57.79a36.01 36.01 0 0 0-1.081-.032 61.55 61.55 0 0 0-3.537.064c-7.223.338-12.32 2.026-16.038 5.315-1.691 1.503-3.728 3.844-3.85 6.49 0 .033-.003.066-.005.098l-.002.024a1.512 1.512 0 0 0-.005.107v.228c0 .04.003.08.006.118.003.035.006.069.006.1.005.036.007.072.01.107.003.04.006.076.012.111v.006c.011.074.022.148.033.212.006.04.015.077.024.114v.003c.008.033.015.065.02.1.012.04.02.076.029.112.008.034.016.07.027.106l.034.11.033.108.041.11a2.461 2.461 0 0 1 .063.166c.019.046.041.095.063.138l.1.196c.01.02.02.039.032.058l.022.036c.02.034.04.068.057.102.015.022.029.043.042.065l.006.01.003.004a.82.82 0 0 0 .072.106.8.8 0 0 0 .04.056l.028.037.065.092c.045.065.09.12.145.174.024.03.05.058.079.089l.078.087.078.076.078.076.089.076.1.076.1.076.11.076.334.218c.122.076.256.153.389.218.145.076.29.142.445.207.167.066.334.131.512.186l.289.098c.096.032.2.066.312.098.045.01.095.033.15.044.056.01.117.033.184.044.2.055.4.098.612.142.211.043.434.076.656.109.234.033.468.055.712.076.245.022.5.044.757.055.267.01.534.022.812.022.29 0 .579 0 .88-.011.3-.01.6-.022.912-.044.623-.043 1.224-.12 1.802-.228.145-.033.29-.055.434-.087.145-.033.278-.066.411-.11l.023-.005.445-.13.022-.012c.145-.043.29-.098.434-.152.145-.066.278-.131.423-.207.133-.087.267-.174.389-.272.134-.098.256-.207.378-.327.123-.12.234-.25.345-.392a4.73 4.73 0 0 0 .312-.446c.1-.163.189-.338.267-.523a4.27 4.27 0 0 0 .211-.578c.056-.207.111-.414.145-.632.033-.218.055-.447.066-.687a4.986 4.986 0 0 0-.022-.742 4.652 4.652 0 0 0-.123-.687 4.386 4.386 0 0 0-.2-.632 4.175 4.175 0 0 0-.278-.578 4.02 4.02 0 0 0-.356-.512 3.92 3.92 0 0 0-.4-.446 3.875 3.875 0 0 0-.456-.37 3.9 3.9 0 0 0-.5-.295 4.018 4.018 0 0 0-.534-.218 4.192 4.192 0 0 0-.556-.142 4.478 4.478 0 0 0-.578-.076 4.84 4.84 0 0 0-.6-.022c-.2 0-.4.011-.6.033-.2.022-.4.055-.59.098-.189.044-.378.098-.556.164-.178.065-.356.142-.523.229a3.942 3.942 0 0 0-.49.283c-.155.11-.3.229-.444.36a3.75 3.75 0 0 0-.39.413c-.122.152-.233.316-.344.49a4.24 4.24 0 0 0-.29.567c-.077.196-.144.403-.2.62-.055.219-.1.448-.133.688a5.51 5.51 0 0 0-.044.742c0 .261.011.512.044.763.034.25.078.49.145.72.066.229.144.446.244.654.1.207.212.403.345.588.134.185.279.36.445.512.167.164.345.306.534.437.189.131.39.24.6.338.212.098.434.175.668.24.233.066.467.11.712.143.244.033.49.055.745.055.256 0 .5-.011.745-.044.245-.033.49-.076.723-.142.234-.065.456-.142.668-.24.21-.098.411-.207.6-.338.19-.131.367-.273.534-.437.166-.152.311-.327.445-.512.133-.185.245-.381.345-.588.1-.208.178-.425.244-.654.067-.23.111-.47.145-.72a5.72 5.72 0 0 0 .044-.763 5.51 5.51 0 0 0-.044-.742 4.896 4.896 0 0 0-.133-.687 4.38 4.38 0 0 0-.2-.621 4.24 4.24 0 0 0-.29-.567 4.1 4.1 0 0 0-.344-.49 3.908 3.908 0 0 0-.39-.413 3.817 3.817 0 0 0-.444-.36 3.942 3.942 0 0 0-.49-.283 3.984 3.984 0 0 0-.523-.229 4.191 4.191 0 0 0-.556-.164c-.19-.043-.39-.076-.59-.098a4.84 4.84 0 0 0-.6-.033c-.2 0-.4.011-.6.022a4.478 4.478 0 0 0-.578.076 4.192 4.192 0 0 0-.556.142 4.018 4.018 0 0 0-.534.218 3.9 3.9 0 0 0-.5.295 3.875 3.875 0 0 0-.456.37 3.92 3.92 0 0 0-.4.446c-.122.163-.245.327-.356.512a4.175 4.175 0 0 0-.278.578c-.078.196-.145.414-.2.632a4.652 4.652 0 0 0-.123.687 4.986 4.986 0 0 0-.022.742c.011.24.033.469.066.687.034.218.089.425.145.632.055.196.122.392.211.578.078.185.167.36.267.523.1.153.2.305.312.446.111.142.222.272.345.392.122.12.244.229.378.327.122.098.256.185.389.272.145.076.278.141.423.207.144.054.289.109.434.152l.022.012.445.13.023.005c.133.044.266.077.41.11.145.032.29.054.435.087.578.109 1.179.185 1.802.228.312.022.612.033.912.044.301.011.59.011.88.011.278 0 .545-.011.812-.022.257-.011.512-.033.757-.055.244-.021.478-.043.712-.076.222-.033.445-.066.656-.109.212-.044.412-.087.612-.142.067-.011.128-.033.184-.044.055-.011.105-.033.15-.044.112-.032.216-.066.312-.098l.29-.098c.177-.055.344-.12.511-.186.156-.065.3-.131.445-.207.133-.065.267-.142.39-.218l.333-.218.111-.076.1-.076.1-.076.089-.076.078-.076.078-.076.078-.087c.029-.031.055-.059.079-.089.055-.054.1-.109.145-.174l.065-.092.028-.037a.8.8 0 0 0 .04-.056.82.82 0 0 0 .072-.106l.003-.004.006-.01c.013-.022.027-.043.042-.065a1.476 1.476 0 0 0 .057-.102l.022-.036a.882.882 0 0 0 .032-.058l.1-.196c.022-.043.044-.092.063-.138a2.461 2.461 0 0 0 .063-.166l.041-.11.033-.108.034-.11c.011-.036.019-.072.027-.106a1.426 1.426 0 0 0 .03-.112c.004-.035.01-.067.019-.1v-.003c.01-.037.018-.074.024-.114.011-.064.022-.138.033-.212v-.006c.006-.035.009-.072.012-.111.003-.035.005-.071.01-.107 0-.031.003-.065.006-.1.003-.039.006-.078.006-.118v-.228c0-.036-.002-.072-.005-.107l-.002-.024c-.002-.032-.005-.065-.005-.098-.122-2.646-2.16-4.987-3.85-6.49-3.718-3.289-8.815-4.977-16.038-5.315a61.55 61.55 0 0 0-3.537-.064c-.364.006-.727.017-1.081.032-.17.224-.36.492-.57.79l-.374.534c-1.421 2.031-3.345 4.781-4.788 5.428l-.067.032h-.078c-.2.011-.478.022-.734-.163a.822.822 0 0 1-.346-.61c-.133-1.187 1.86-3.876 3.74-6.12a5.237 5.237 0 0 1 .2.005l.02.001c.069.002.14.005.214.005 1.702.054 3.06.108 3.728.392.434.185.757.5.913.893.122.316.122.63.066.936l.089-.033.01-.003a1.23 1.23 0 0 0 .08-.03c.278-.108.868-.315 1.368-.086l.089.043.056.076c.445.61-.022 1.362-.445 2.026l-.015.024c-.242.387-.52.832-.53 1.13.122.055.456.087 1.347-.294.879-.381 1.991-1.023 3.06-1.655 2.392-1.405 3.917-2.243 4.842-2.025.2.054.39.185.5.37.333.619-.197 1.445-.708 2.238l-.005.005c-.222.338-.445.686-.5.882a.305.305 0 0 0 0 .174c0-.005.005-.002.017.003.015.007.032.013.05.019.545.13 1.947.065 5.253-1.851l.006-.053.036-.307c.012-.083.024-.163.036-.24.211-1.382 1.124-2.841 2.248-3.636.567-.392 1.124-.556 1.613-.469.367.065.668.262.857.545.2.305.256.697.156 1.122-.356 1.48-2.181 2.787-3.628 3.68.025.092.055.184.089.273 1.589 3.99 9.757 2.455 13.704 1.713l.018-.004c.14-.026.28-.052.42-.078l.006-.001.165-.03 1.535-.284-.728-2.958a2.803 2.803 0 0 1 .29-2.066Z" />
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
