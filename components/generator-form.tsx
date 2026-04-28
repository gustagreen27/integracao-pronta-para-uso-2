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
          <div className="signature__trigger">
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
            <button
              type="button"
              className="button outlined outlined--green button--md"
              aria-label="Upload signature"
              onClick={() => document.getElementById(fieldName)?.click()}
            >
              <svg width="80" height="28" viewBox="0 0 80 29" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g fill="#000">
                  <path fillRule="evenodd" clipRule="evenodd" d="M66.066 11.437a2.803 2.803 0 0 0-.29 2.066l.728 2.958-1.535.285-.165.029-.006.001a14.67 14.67 0 0 0-.42.078l-.018.004c-3.947.742-12.115 2.277-13.704-1.713a2.64 2.64 0 0 1-.089-.273c1.447-.893 3.272-2.2 3.628-3.68.1-.425.045-.817-.156-1.122a1.28 1.28 0 0 0-.857-.545c-.49-.087-1.046.077-1.613.469-1.124.795-2.037 2.254-2.248 3.637a6.144 6.144 0 0 0-.036.239l-.036.307-.006.053c-3.306 1.916-4.708 1.982-5.253 1.851a.232.232 0 0 1-.05-.019c-.012-.005-.017-.008-.017-.003a.305.305 0 0 1 0-.174c.055-.196.278-.544.5-.882l.005-.005c.51-.793 1.041-1.619.708-2.238a.759.759 0 0 0-.5-.37c-.925-.218-2.45.62-4.842 2.025-1.069.632-2.181 1.274-3.06 1.655-.891.381-1.225.349-1.347.294.01-.298.288-.743.53-1.13l.015-.024c.423-.664.89-1.416.445-2.026l-.056-.076-.089-.043c-.5-.229-1.09-.022-1.368.087a1.23 1.23 0 0 1-.08.029l-.01.003-.089.033c.056-.305.056-.62-.066-.936-.156-.393-.479-.708-.913-.893-.668-.284-2.026-.338-3.728-.392H32.5c1.88-2.244 3.873-4.933 3.74-6.12a.822.822 0 0 0-.346-.61c-.256-.185-.534-.174-.734-.163h-.078l-.067.032c-1.443.647-3.367 3.397-4.788 5.428l-.374.534c-.21.298-.4.566-.57.79" />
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
