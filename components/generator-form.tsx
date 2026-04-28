"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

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

interface GeneratorFormProps {
  generatorId: string
  generatorName: string
  fields?: Field[]
}

// Campos padrão caso a API não retorne fields
const DEFAULT_FIELDS: Field[] = [
  { name: "FN", label: "First Name", type: "text", required: true },
  { name: "LN", label: "Last Name", type: "text", required: true },
  { name: "DOB", label: "Date of Birth", type: "text", placeholder: "DD.MM.YYYY", required: true },
]

export function GeneratorForm({ generatorId, generatorName, fields }: GeneratorFormProps) {
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [images, setImages] = useState<Record<string, string>>({})
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [taskId, setTaskId] = useState<string | null>(null)
  const [generationStatus, setGenerationStatus] = useState<"idle" | "added" | "started" | "restart" | "end" | "error">("idle")

  // Usar campos da API ou campos padrão
  const formFields = fields && fields.length > 0 ? fields : DEFAULT_FIELDS

  // Inicializar formData com valores default dos campos
  useEffect(() => {
    const initialData: Record<string, string> = {}
    formFields.forEach(field => {
      if (field.default) {
        initialData[field.name] = field.default
      }
    })
    setFormData(prev => ({ ...initialData, ...prev }))
  }, [formFields])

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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to generate document")
      }

      if (result.status === "SUCCESS") {
        setTaskId(result.task_id)
        setGenerationStatus("added")
        setLoading(true)
      } else if (result.status === "FAIL") {
        if (result.reason === "GOOGLE_RECAPTCHA") {
          setError("reCAPTCHA error. Please try again.")
        } else if (result.reason === "FORM_ERROR") {
          setError("Form error. Please check the fields.")
        } else if (result.reason === "MRZ_ERROR") {
          setError("MRZ error. Please check the data.")
        }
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
    } catch (err) {
      setError("Failed to download document")
    }
  }

  useEffect(() => {
    if (!taskId || generationStatus === "end" || generationStatus === "error") return

    const pollResult = async () => {
      try {
        const response = await fetch(`/api/generate/status?taskId=${taskId}`)
        const result = await response.json()

        if (result.status === "ADDED") {
          setGenerationStatus("added")
        } else if (result.status === "RESTART") {
          setGenerationStatus("restart")
        } else if (result.status === "STARTED") {
          setGenerationStatus("started")
        } else if (result.status === "END") {
          setGenerationStatus("end")
          setPreview(result.image_preview)
          setLoading(false)
        } else if (result.status === "MRZ_ERROR" || result.status === "SERVER_ERROR") {
          setGenerationStatus("error")
          setError(result.status === "MRZ_ERROR" ? "MRZ error. Please check the data." : "Server error.")
          setLoading(false)
        } else if (result.status === "NOT_QUEUE") {
          setGenerationStatus("error")
          setError("Document not in queue.")
          setLoading(false)
        }
      } catch (err) {
        setGenerationStatus("error")
        setError("Error checking status.")
        setLoading(false)
      }
    }

    const timer = setTimeout(pollResult, 3000)
    return () => clearTimeout(timer)
  }, [taskId, generationStatus])

  const validateField = (field: Field, value: string) => {
    if (field.required && !value?.trim()) {
      return false
    }
    if (field.pattern && value) {
      const regex = new RegExp(field.pattern)
      return regex.test(value)
    }
    return true
  }

  const isFormValid = () => {
    const requiredFields = formFields.filter((f) => f.required)
    return requiredFields.every((field) => {
      if (field.type === "file" || field.type === "image") {
        return images[field.name]
      }
      return formData[field.name] && validateField(field, formData[field.name])
    })
  }

  // Normalizar options para o formato { value, label }
  const normalizeOptions = (options?: FieldOption[] | string[]): FieldOption[] => {
    if (!options) return []
    return options.map(opt => {
      if (typeof opt === 'string') {
        return { value: opt, label: opt }
      }
      return opt
    })
  }

  const renderField = (field: Field) => {
    const fieldType = field.type.toLowerCase()

    if (fieldType === "file" || fieldType === "image") {
      return (
        <div
          className="file-upload-wrapper"
          onDragOver={(e) => {
            e.preventDefault()
            e.currentTarget.classList.add("drag_over")
          }}
          onDragLeave={(e) => {
            e.currentTarget.classList.remove("drag_over")
          }}
          onDrop={(e) => {
            e.preventDefault()
            e.currentTarget.classList.remove("drag_over")
            const file = e.dataTransfer.files[0]
            if (file) handleFileUpload(field.name, file)
          }}
        >
          <Input
            id={field.name}
            type="file"
            accept="image/*"
            required={field.required}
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
        <Select
          value={formData[field.name] || ""}
          onValueChange={(value) => handleInputChange(field.name, value)}
          required={field.required}
        >
          <SelectTrigger>
            <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )
    }

    if (fieldType === "textarea") {
      return (
        <textarea
          id={field.name}
          value={formData[field.name] || ""}
          onChange={(e) => handleInputChange(field.name, e.target.value)}
          placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
          required={field.required}
          className="form-textarea"
          rows={4}
        />
      )
    }

    // Default: input text, number, date, etc.
    return (
      <Input
        id={field.name}
        type={fieldType === "number" ? "number" : "text"}
        value={formData[field.name] || ""}
        onChange={(e) => handleInputChange(field.name, e.target.value)}
        placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
        required={field.required}
        className={validateField(field, formData[field.name] || "") ? "ready" : ""}
      />
    )
  }

  return (
    <div className="generator-form-container">
      <div className="form-section">
        {generationStatus === "added" && (
          <div className="status-modal">
            <p>Document added to queue...</p>
          </div>
        )}
        {generationStatus === "restart" && (
          <div className="status-modal">
            <p>Restarting generation...</p>
          </div>
        )}
        {generationStatus === "started" && (
          <div className="status-modal">
            <p>Generating document...</p>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        <form
          className="generator-form"
          onSubmit={(e) => {
            e.preventDefault()
            handleGenerate()
          }}
        >
          <h3 className="form-section-title">Input Fields</h3>

          {formFields.map((field) => (
            <div key={field.name} className="form-field">
              <Label htmlFor={field.name}>
                {field.label}
                {field.required && <span className="required-mark"> *</span>}
              </Label>
              {renderField(field)}
            </div>
          ))}

          <div className="form-actions">
            <Button
              type="submit"
              disabled={loading || !isFormValid()}
              className={`generate-button ${isFormValid() ? "active" : ""}`}
            >
              {loading ? "Generating..." : "Generate"}
            </Button>
          </div>
        </form>
      </div>

      {preview && (
        <div className="preview-section">
          <h2>Preview</h2>
          <div className="document-preview content_result_img">
            <div className="content_result_img_wrapper">
              <img src={preview} alt="Document preview" />
            </div>
          </div>
          <div className="preview-actions">
            <Button variant="outline" onClick={() => setPreview(null)}>
              Edit
            </Button>
            <Button onClick={handleDownload}>Download</Button>
          </div>
        </div>
      )}
    </div>
  )
}
