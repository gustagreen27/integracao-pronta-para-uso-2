"use client"

import { useState, useEffect } from "react"

interface FieldOption {
  value: string
  label: string
}

interface Field {
  name: string
  type: string
  label: string
  required?: boolean
  placeholder?: string
  options?: FieldOption[] | string[]
  pattern?: string
  default?: string
}

interface Step {
  name: string
  fields: Field[]
}

interface GeneratorFormProps {
  generatorId: string
  generatorName: string
  fields?: Field[]
  steps?: Step[]
}

export function GeneratorForm({ generatorId, generatorName, fields, steps }: GeneratorFormProps) {
  const [activeStep, setActiveStep] = useState(0)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [images, setImages] = useState<Record<string, string>>({})
  const [preview, setPreview] = useState<string | null>(null)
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

  // Inicializar formData com valores default
  useEffect(() => {
    const initialData: Record<string, string> = {}
    allFields.forEach(field => {
      if (field.default) {
        initialData[field.name] = field.default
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
          setPreview(result.image_preview)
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

    if (fieldType === "file" || fieldType === "image") {
      return (
        <div className="file-upload-wrapper">
          <input
            id={field.name}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFileUpload(field.name, file)
            }}
          />
          {images[field.name] && (
            <div className="form_preview">
              <img src={images[field.name]} alt="Preview" />
            </div>
          )}
        </div>
      )
    }

    if (fieldType === "select" || fieldType === "dropdown") {
      const options = normalizeOptions(field.options)
      return (
        <select
          id={field.name}
          value={formData[field.name] || ""}
          onChange={(e) => handleInputChange(field.name, e.target.value)}
          className="form-select"
        >
          <option value="">Select {field.label.toLowerCase()}</option>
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
          id={field.name}
          value={formData[field.name] || ""}
          onChange={(e) => handleInputChange(field.name, e.target.value)}
          placeholder={field.placeholder || ""}
          className="form-textarea"
          rows={4}
        />
      )
    }

    return (
      <input
        id={field.name}
        type={fieldType === "number" ? "number" : "text"}
        value={formData[field.name] || ""}
        onChange={(e) => handleInputChange(field.name, e.target.value)}
        placeholder={field.placeholder || ""}
        className="form-input"
      />
    )
  }

  const currentStepFields = formSteps[activeStep]?.fields || []

  return (
    <div className="generator-form-layout">
      {/* Left Column - Form */}
      <div className="generator-form-left">
        {/* Steps tabs */}
        <div className="generator-steps">
          {formSteps.map((step, index) => (
            <div
              key={index}
              className={`generator-step ${index === activeStep ? "active" : ""}`}
              onClick={() => setActiveStep(index)}
            >
              {step.name || `Step ${index + 1}`}
            </div>
          ))}
        </div>

        {/* Form content */}
        <div className="generator-form-content">
          <h3 className="generator-form-title">Input fields</h3>

          {error && <div className="generator-form-error">{error}</div>}

          {loading && generationStatus !== "idle" && (
            <div className="generator-form-status">
              {generationStatus === "added" && "Document added to queue..."}
              {generationStatus === "started" && "Generating document..."}
              {generationStatus === "restart" && "Restarting generation..."}
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); handleGenerate(); }}>
            {currentStepFields.map((field) => (
              <div key={field.name} className="generator-form-field">
                <label htmlFor={field.name}>
                  {field.required && <span className="required-star">*</span>}
                  {field.label}
                </label>
                {renderField(field)}
              </div>
            ))}

            <div className="generator-form-actions">
              {activeStep > 0 && (
                <button
                  type="button"
                  className="button grey"
                  onClick={() => setActiveStep(activeStep - 1)}
                >
                  Previous
                </button>
              )}
              {activeStep < formSteps.length - 1 ? (
                <button
                  type="button"
                  className="button green"
                  onClick={() => setActiveStep(activeStep + 1)}
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  className="button green"
                  disabled={loading}
                >
                  {loading ? "Generating..." : "Generate"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Right Column - Result */}
      <div className="generator-form-right">
        <h3 className="generator-result-title">Result:</h3>
        <div className="generator-result-preview">
          {preview ? (
            <img src={preview} alt="Generated document" />
          ) : (
            <div className="generator-result-placeholder">
              {loading ? "Generating..." : "Preview will appear here"}
            </div>
          )}
        </div>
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
  )
}
