"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface GeneratorFormProps {
  generatorId: string
  generatorName: string
}

const DOCUMENT_FIELDS: Record<string, any[]> = {
  passport: [
    { name: "LN", label: "Sobrenome", type: "text", required: true },
    { name: "FN", label: "Nome", type: "text", required: true },
    { name: "NUMBER", label: "Número do Passaporte", type: "text", required: true },
    { name: "DOB", label: "Data de Nascimento (DD.MM.YYYY)", type: "text", placeholder: "16.10.1986", required: true },
    { name: "DOI", label: "Data de Emissão (DD.MM.YYYY)", type: "text", placeholder: "15.12.2017", required: true },
    { name: "DOE", label: "Data de Validade (DD.MM.YYYY)", type: "text", placeholder: "15.12.2027", required: true },
    {
      name: "SEX",
      label: "Sexo",
      type: "select",
      options: [
        { value: "M", label: "Masculino" },
        { value: "F", label: "Feminino" },
      ],
      required: true,
    },
    { name: "POB", label: "Local de Nascimento", type: "text", required: true },
    { name: "AUTHORITY", label: "Autoridade", type: "text", required: true },
    {
      name: "BACKGROUND",
      label: "Tipo de Fundo",
      type: "select",
      options: [
        { value: "Photo", label: "Foto" },
        { value: "Color", label: "Cor Sólida" },
      ],
      required: true,
    },
    { name: "BACKGROUND_NUMBER", label: "Número do Fundo", type: "text", required: false },
    { name: "image1", label: "Foto Principal", type: "file", required: true },
    { name: "image2", label: "Foto Secundária", type: "file", required: false },
  ],
  drivers_license: [
    { name: "LN", label: "Sobrenome", type: "text", required: true },
    { name: "FN", label: "Nome", type: "text", required: true },
    { name: "NUMBER", label: "Número da Carteira", type: "text", required: true },
    { name: "DOB", label: "Data de Nascimento (DD.MM.YYYY)", type: "text", placeholder: "16.10.1986", required: true },
    { name: "DOI", label: "Data de Emissão (DD.MM.YYYY)", type: "text", placeholder: "15.12.2017", required: true },
    { name: "DOE", label: "Data de Validade (DD.MM.YYYY)", type: "text", placeholder: "15.12.2027", required: true },
    {
      name: "SEX",
      label: "Sexo",
      type: "select",
      options: [
        { value: "M", label: "Masculino" },
        { value: "F", label: "Feminino" },
      ],
      required: true,
    },
    { name: "ADDRESS", label: "Endereço", type: "text", required: true },
    { name: "CLASS", label: "Classe", type: "text", required: true },
    { name: "image1", label: "Foto", type: "file", required: true },
    { name: "image2", label: "Assinatura", type: "file", required: true },
  ],
  id_card: [
    { name: "LN", label: "Sobrenome", type: "text", required: true },
    { name: "FN", label: "Nome", type: "text", required: true },
    { name: "NUMBER", label: "Número do Documento", type: "text", required: true },
    { name: "DOB", label: "Data de Nascimento (DD.MM.YYYY)", type: "text", placeholder: "16.10.1986", required: true },
    { name: "DOI", label: "Data de Emissão (DD.MM.YYYY)", type: "text", placeholder: "15.12.2017", required: true },
    { name: "DOE", label: "Data de Validade (DD.MM.YYYY)", type: "text", placeholder: "15.12.2027", required: true },
    {
      name: "SEX",
      label: "Sexo",
      type: "select",
      options: [
        { value: "M", label: "Masculino" },
        { value: "F", label: "Feminino" },
      ],
      required: true,
    },
    { name: "NATIONALITY", label: "Nacionalidade", type: "text", required: true },
    { name: "image1", label: "Foto", type: "file", required: true },
  ],
}

export function GeneratorForm({ generatorId, generatorName }: GeneratorFormProps) {
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [images, setImages] = useState<Record<string, string>>({})
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [taskId, setTaskId] = useState<string | null>(null)
  const [generationStatus, setGenerationStatus] = useState<"idle" | "added" | "started" | "restart" | "end" | "error">(
    "idle",
  )
  const [pollCount, setPollCount] = useState(0)
  const [currentStep, setCurrentStep] = useState(1)
  const totalSteps = 4

  const getDocumentType = () => {
    if (generatorId.includes("passport")) return "passport"
    if (generatorId.includes("drivers") || generatorId.includes("license")) return "drivers_license"
    if (generatorId.includes("id") || generatorId.includes("card")) return "id_card"
    return "passport" // default
  }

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
          login: formData.login || process.env.NEXT_PUBLIC_VERIFTOOLS_LOGIN || "",
          password: formData.password || process.env.NEXT_PUBLIC_VERIFTOOLS_PASSWORD || "",
        },
        documentData: Object.fromEntries(
          Object.entries(formData).filter(([key]) => !key.startsWith("image") && key !== "login" && key !== "password"),
        ),
        images: images,
      }

      console.log("[v0] Sending generation request:", { generatorId, fieldsCount: Object.keys(formData).length })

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

      console.log("[v0] Generation response:", result)

      if (result.status === "SUCCESS") {
        setTaskId(result.task_id)
        setGenerationStatus("added")
        setLoading(true)
      } else if (result.status === "FAIL") {
        if (result.reason === "GOOGLE_RECAPTCHA") {
          setError("Erro de reCAPTCHA. Tente novamente.")
        } else if (result.reason === "FORM_ERROR") {
          setError("Erro no formulário. Verifique os campos.")
        } else if (result.reason === "MRZ_ERROR") {
          setError("Erro de MRZ. Verifique os dados.")
        }
        setLoading(false)
      }
    } catch (err) {
      console.error("[v0] Generation error:", err)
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
      console.error("[v0] Download error:", err)
      setError("Failed to download document")
    }
  }

  const documentType = getDocumentType()
  const fields = DOCUMENT_FIELDS[documentType] || DOCUMENT_FIELDS.passport

  useEffect(() => {
    if (!taskId || generationStatus === "end" || generationStatus === "error") return

    const pollResult = async () => {
      try {
        const response = await fetch(`/api/generate/status?taskId=${taskId}`)
        const result = await response.json()

        if (result.status === "ADDED") {
          setGenerationStatus("added")
          setLoading(true)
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
          setError(result.status === "MRZ_ERROR" ? "Erro de MRZ. Verifique os dados." : "Erro no servidor.")
          setLoading(false)
        } else if (result.status === "NOT_QUEUE") {
          setGenerationStatus("error")
          setError("Documento não está na fila.")
          setLoading(false)
        }
      } catch (err) {
        console.error("[v0] Poll error:", err)
        setGenerationStatus("error")
        setError("Erro ao verificar status.")
        setLoading(false)
      }
    }

    const timer = setTimeout(pollResult, 3000)
    return () => clearTimeout(timer)
  }, [taskId, generationStatus, pollCount])

  const validateField = (field: any, value: string) => {
    if (field.required && !value.trim()) {
      return false
    }
    if (field.pattern) {
      const regex = new RegExp(field.pattern)
      return regex.test(value)
    }
    return true
  }

  const isFormValid = () => {
    const requiredFields = fields.filter((f) => f.required)
    return requiredFields.every((field) => {
      if (field.type === "file") {
        return images[field.name]
      }
      return formData[field.name] && validateField(field, formData[field.name])
    })
  }

  return (
    <div className="generator-form-container">
      <div className="form-section">
        <div className="steps-navigation">
          {[1, 2, 3, 4].map((step) => (
            <button
              key={step}
              type="button"
              className={`step-button ${currentStep === step ? "active" : ""} ${currentStep > step ? "completed" : ""}`}
              onClick={() => setCurrentStep(step)}
            >
              <span className="step-number">Etapa {step}</span>
            </button>
          ))}
        </div>

        <h2>Campos de entrada</h2>

        {generationStatus === "added" && (
          <div className="status-modal">
            <p>Documento adicionado à fila...</p>
          </div>
        )}
        {generationStatus === "restart" && (
          <div className="status-modal">
            <p>Reiniciando geração...</p>
          </div>
        )}
        {generationStatus === "started" && (
          <div className="status-modal">
            <p>Gerando documento...</p>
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
          <div className="credentials-section">
            <h3 style={{ marginBottom: "1rem", fontSize: "1.1rem", fontWeight: 600 }}>Credenciais de Acesso</h3>

            <div className="form-field">
              <Label htmlFor="login">
                Login
                <span style={{ color: "#ff6b35" }}> *</span>
              </Label>
              <Input
                id="login"
                type="text"
                value={formData.login || process.env.NEXT_PUBLIC_VERIFTOOLS_LOGIN || ""}
                onChange={(e) => handleInputChange("login", e.target.value)}
                placeholder="Digite seu login"
                required
              />
            </div>

            <div className="form-field">
              <Label htmlFor="password">
                Senha
                <span style={{ color: "#ff6b35" }}> *</span>
              </Label>
              <Input
                id="password"
                type="password"
                value={formData.password || process.env.NEXT_PUBLIC_VERIFTOOLS_PASSWORD || ""}
                onChange={(e) => handleInputChange("password", e.target.value)}
                placeholder="Digite sua senha"
                required
              />
            </div>
          </div>

          <div style={{ borderTop: "1px solid #e5e7eb", margin: "1.5rem 0", paddingTop: "1.5rem" }}>
            <h3 style={{ marginBottom: "1rem", fontSize: "1.1rem", fontWeight: 600 }}>Dados do Documento</h3>
          </div>

          {fields.map((field) => (
            <div key={field.name} className="form-field">
              <Label htmlFor={field.name}>
                {field.label}
                {field.required && <span style={{ color: "#ff6b35" }}> *</span>}
              </Label>
              {field.type === "file" ? (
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
                      <img src={images[field.name] || "/placeholder.svg"} alt="Preview" />
                    </div>
                  )}
                </div>
              ) : field.type === "select" ? (
                <Select
                  value={formData[field.name] || ""}
                  onValueChange={(value) => handleInputChange(field.name, value)}
                  required={field.required}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={`Selecione ${field.label.toLowerCase()}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((option: any) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id={field.name}
                  type={field.type}
                  value={formData[field.name] || ""}
                  onChange={(e) => handleInputChange(field.name, e.target.value)}
                  placeholder={field.placeholder || `Digite ${field.label.toLowerCase()}`}
                  required={field.required}
                  className={validateField(field, formData[field.name] || "") ? "ready" : ""}
                />
              )}
            </div>
          ))}

          <div className="form-actions">
            <Button
              type="submit"
              disabled={loading || !isFormValid()}
              className={`generate-button ${isFormValid() ? "active" : ""}`}
            >
              {loading ? "Gerando..." : "Gerar Documento"}
            </Button>
            <p className="pricing-info">Custo: $0.99 por documento</p>
          </div>
        </form>
      </div>

      {preview && (
        <div className="preview-section">
          <h2>Pré-visualização</h2>
          <div className="document-preview content_result_img">
            <div className="content_result_img_wrapper">
              <img src={preview || "/placeholder.svg"} alt="Document preview" />
            </div>
          </div>
          <div className="preview-actions">
            <Button variant="outline" onClick={() => setPreview(null)}>
              Editar
            </Button>
            <Button onClick={handleDownload}>Baixar Documento</Button>
          </div>
        </div>
      )}
    </div>
  )
}
