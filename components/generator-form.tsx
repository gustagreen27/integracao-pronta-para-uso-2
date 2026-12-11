"use client"

import { useState, useEffect } from "react"
import { LoginModal } from "./login-modal"

interface FieldOption {
  value: string
  label: string
}

interface Field {
  id?: number
  key?: string
  input_label?: string
  input_label_default?: string
  input_placeholder?: string
  input_placeholder_default?: string
  input_name?: string
  type?: string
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
  const [showModal, setShowModal] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)

  // Check if user is logged in via JWT auth
  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' })
        setIsLoggedIn(response.ok)
      } catch {
        setIsLoggedIn(false)
      }
    }
    checkUser()
  }, [])

  // Converter fields para steps se não houver steps definidos
  const formSteps: Step[] = steps && steps.length > 0 
    ? steps 
    : fields && fields.length > 0 
      ? [{ name: "Step 1", fields }] 
      : [{ name: "Step 1", fields: [] }]

  // Todos os campos de todas as etapas
  const allFields = formSteps.flatMap(step => step.fields)

  // Helper para obter nome do campo (suporta API e legacy)
  const getFieldName = (field: Field) => field.input_name || field.name || field.key || ''
  const getFieldLabel = (field: Field) =>
    field.input_label ||
    field.input_label_default ||
    field.label ||
    (field.key ? field.key.replace(/[_-]+/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : '')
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

  const handleAddToCart = async () => {
    if (!preview) return
    
    try {
      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_slug: generatorId,
          item_img: preview.replace('_watermark', ''), // Image without watermark
          price: 0 // Default price, can be adjusted
        })
      })
      
      const result = await response.json()
      
      if (result.success) {
        alert('Item added to cart!')
      } else {
        alert(result.error || 'Failed to add to cart')
      }
    } catch {
      alert('Failed to add to cart')
    }
  }

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    setGenerationStatus("idle")
    setShowModal(true)

    try {
      // Build the exact PSD API `data` object using input_name as the key.
      const data: Record<string, string | number | boolean> = {}
      Object.entries(formData).forEach(([key, value]) => {
        if (key.startsWith("image") || value === "" || value == null) return

        const field = (fields || []).find((item) => getFieldName(item) === key)
        const fieldType = (field?.type || "text").toLowerCase()
        if (fieldType === "number") {
          const numericValue = Number(value)
          if (Number.isFinite(numericValue)) data[key] = numericValue
        } else if (fieldType === "boolean" || fieldType === "checkbox") {
          data[key] = value === "true" || value === "1"
        } else {
          data[key] = value
        }
      })

      // Create the same multipart payload accepted by the PSD API curl example.
      const formDataPayload = new FormData()
      formDataPayload.append("generator", generatorId)
      formDataPayload.append("data", JSON.stringify(data))
      formDataPayload.append("format", "png")
      formDataPayload.append("quality", "90")

      // Append images if any
      Object.entries(images).forEach(([key, value]) => {
        if (value && value.startsWith("data:")) {
          // Convert base64 to blob
          const byteString = atob(value.split(",")[1])
          const mimeString = value.split(",")[0].split(":")[1].split(";")[0]
          const ab = new ArrayBuffer(byteString.length)
          const ia = new Uint8Array(ab)
          for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i)
          }
          const blob = new Blob([ab], { type: mimeString })
          formDataPayload.append(key, blob, `${key}.jpg`)
        }
      })

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formDataPayload,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || result.detail || "Failed to generate document")
      }

      const jobId = result.data?.job_id || result.job_id
      if (jobId) {
        setTaskId(jobId)
        setGenerationStatus("added")
      } else {
        setError("No task ID returned")
        setLoading(false)
        setShowModal(false)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate document")
      setLoading(false)
      setShowModal(false)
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
  const [pollCount, setPollCount] = useState(0)
  
  useEffect(() => {
    if (!taskId || generationStatus === "end" || generationStatus === "error") return

    const pollResult = async () => {
      try {
        // Add timestamp to prevent caching (CDN, browser, proxy)
        const timestamp = Date.now()
        const response = await fetch(`/api/generate/status?taskId=${taskId}&_t=${timestamp}`, {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
          }
        })
        const result = await response.json()

        const job = result.data || result
        const status = String(job.status || "").toLowerCase()

        if (status === "completed" || status === "end") {
          setGenerationStatus("end")
          if (job.image_url) setPreview(job.image_url)
          setLoading(false)
          setShowModal(false)
          setPollCount(0)
        } else if (status === "failed" || status === "error") {
          setGenerationStatus("error")
          setError(typeof job.error === "object" ? job.error?.message : job.error || "Generation failed")
          setLoading(false)
          setShowModal(false)
          setPollCount(0)
        } else {
          setGenerationStatus(status === "processing" ? "started" : "added")
          setPollCount(prev => prev + 1)
        }
      } catch {
        setGenerationStatus("error")
        setError("Error checking status")
        setLoading(false)
        setShowModal(false)
        setPollCount(0) // Reset for next generation
      }
    }

    // PSD jobs are polled every 2 seconds, with a 180-second total timeout.
    if (pollCount >= 90) {
      setGenerationStatus("error")
      setError("Generation timed out after 180 seconds")
      setLoading(false)
      setShowModal(false)
      return
    }
    const timer = setTimeout(pollResult, 2000)
    return () => clearTimeout(timer)
  }, [taskId, generationStatus, pollCount])

  const normalizeOptions = (options?: FieldOption[] | string[]): FieldOption[] => {
    if (!options) return []
    return options.map(opt => typeof opt === 'string' ? { value: opt, label: opt } : opt)
  }

  // Helper to check for radio button pattern {{OPTION}}{{OPTION}}
  const getRadioOptions = (field: Field): string[] | null => {
    const sources = [
      getFieldPlaceholder(field),
      getFieldDefault(field),
      getFieldLabel(field)
    ]
    for (const source of sources) {
      const match = (source || '').match(/\{\{([^}]+)\}\}/g)
      if (match && match.length > 1) {
        return match.map(m => m.replace(/\{\{|\}\}/g, ''))
      }
    }
    return null
  }

  // Clean label by removing {{OPTIONS}} pattern
  const cleanLabel = (label: string): string => {
    return label.replace(/\{\{[^}]+\}\}/g, '').trim()
  }

  const renderField = (field: Field) => {
    const fieldType = (field.type || "text").toLowerCase()
    const fieldName = getFieldName(field)
    const fieldLabel = getFieldLabel(field)
    const fieldPlaceholder = getFieldPlaceholder(field)
    const fieldDefault = getFieldDefault(field)

    // Check for {{OPTION}}{{OPTION}} pattern
    const radioOptions = getRadioOptions(field)
    if (radioOptions) {
      const currentValue = formData[fieldName] || radioOptions[0]
      
      return (
        <div className="labels-group-wrapper">
          <div id={fieldName} className="labels-group">
            {radioOptions.map((option) => (
              <label key={option} className="radio">
                <input
                  type="radio"
                  name={fieldName}
                  value={option}
                  checked={currentValue === option}
                  onChange={(e) => handleInputChange(fieldName, e.target.value)}
                />
                <span className="radio__circle"></span>
                <span className="radio__label">{option}</span>
              </label>
            ))}
          </div>
        </div>
      )
    }

    // Check if it's a signature field
    const isSignature = fieldLabel.toLowerCase().includes("signature")
    
    // Check if it's a photo/image field (not signature)
    const isPhotoField = (fieldType === "file" || fieldType === "image" || fieldName.toLowerCase().includes("image") || fieldLabel.toLowerCase().includes("photo")) && !isSignature

    if (isPhotoField) {
      const defaultPhoto = field.default || field.placeholder || `https://backend.com.de/media/generators/USA Passport/image1/PHOTODROP.jpg`
      const currentImage = images[fieldName] || defaultPhoto
      return (
        <div className="photo-upload">
          <div className="photo-upload__preview">
            <img alt={fieldName} src={currentImage} />
          </div>
          <label className="photo-upload__button">
            <input
              type="file"
              id={fieldName}
              accept="image/jpeg,image/png,image/jpg"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFileUpload(fieldName, file)
              }}
            />
            <span>Upload file</span>
          </label>
        </div>
      )
    }

    if (isSignature || fieldType === "file" || fieldType === "image") {
      const defaultSignature = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/signature-WQAVda2pgFOaoyX7lXQVGP39I5UULm.webp"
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
              <img src="/images/signature-icon.svg" alt="Upload signature" width="80" height="28" />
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
          {preview && !isLoggedIn && (
            <div className="generator-download-buttons">
              <a 
                className="button generator-download-btn" 
                href={preview} 
                download
              >
                Download
              </a>
              <button
                type="button"
                className="button green generator-download-btn-nowatermark"
                onClick={() => setShowLoginModal(true)}
              >
                Download without watermark
              </button>
            </div>
          )}
          {preview && isLoggedIn && (
            <div className="generator-download-buttons">
              <a 
                className="button generator-download-btn" 
                href={preview} 
                download
              >
                Download
              </a>
              <button
                type="button"
                className="button green generator-download-btn-nowatermark"
                onClick={handleAddToCart}
              >
                Add to cart
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className="cart-icon">
                  <path d="M10 20h13.438a3 3 0 0 0 2.911-2.272l2.311-9.244A2 2 0 0 0 26.719 6h-19L7.4 5.051A3 3 0 0 0 4.559 3H3a1 1 0 0 0 0 2h1.559a1 1 0 0 1 .949.684l.534 1.6a.68.68 0 0 0 .019.054l3.565 10.7a2.984 2.984 0 0 0-.657 5.768A3 3 0 1 0 13.22 24h7.56a3 3 0 1 0 4.44 0h.48a1 1 0 0 0 0-2H10a1 1 0 0 1 0-2Zm9.58-8-.166 2H16.18l-.333-2Zm-4.066-2-.334-2h4.734l-.167 2Zm9.706 4h-3.8l.166-2h4.134Zm-8.373 4-.333-2h2.733l-.167 2Zm-2.694-4h-3.765l-.667-2h4.1Zm.333 2 .334 2h-3.1l-.667-2Zm8.952 2h-2.352l.167-2h3.467l-.311 1.242a1 1 0 0 1-.971.758ZM26.72 8l-.5 2h-4.467l.167-2ZM13.153 8l.333 2H9.054l-.666-2ZM23 27a1 1 0 1 1 1-1 1 1 0 0 1-1 1Zm-12 0a1 1 0 1 1 1-1 1 1 0 0 1-1 1Z" data-name="Mall/Shop" fill="currentColor"></path>
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Login Modal for Download without watermark */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        mode="signup"
      />

      {/* Loading Modal */}
      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-card">
              <div className="status">
                <h2 className="status-title">Trying to connect to the server</h2>
                <p className="status-description">
                  If you see this this message more than 10,<br />
                  please check your internet connection.
                </p>
                <img alt="loading" src="https://enworld.org/media/loading-gif-gif.111398/full" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
