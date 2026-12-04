import { Bot, SendHorizontal, Sparkles, UserRound } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { copilotApi } from '@/api/endpoints'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Spinner'
import { mensagemDeErro } from '@/lib/erros'
import { cn } from '@/lib/utils'

interface CopilotPanelProps {
  open: boolean
  onClose: () => void
  oportunidadeId?: string
  oportunidadeTitulo?: string
}

interface Mensagem {
  id: number
  autor: 'usuario' | 'copilot'
  texto: string
  fontes?: string[]
  requerHumano?: boolean
}

const SUGESTOES = [
  'Quais são os pré-requisitos desta vaga?',
  'Como funciona o processo de inscrição?',
  'O percentual de compatibilidade é eliminatório?',
]

let proximoId = 0
function criarMensagem(autor: Mensagem['autor'], texto: string, extras?: Partial<Mensagem>): Mensagem {
  proximoId += 1
  return { id: proximoId, autor, texto, ...extras }
}

export function CopilotPanel({
  open,
  onClose,
  oportunidadeId,
  oportunidadeTitulo,
}: CopilotPanelProps) {
  const idCampo = useId()
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [historico, setHistorico] = useState<Mensagem[]>(() => [
    criarMensagem(
      'copilot',
      oportunidadeTitulo
        ? `Olá! Sou o UniHub Copilot. Posso tirar dúvidas sobre “${oportunidadeTitulo}”: requisitos, prazos, editais e o cálculo de compatibilidade. O que você quer saber?`
        : 'Olá! Sou o UniHub Copilot. Posso ajudar com dúvidas sobre oportunidades, requisitos e inscrições. Como posso ajudar?',
    ),
  ])
  const fimRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      fimRef.current?.scrollIntoView({ block: 'end' })
    }
  }, [historico, open])

  const enviar = async (conteudo: string) => {
    const pergunta = conteudo.trim()
    if (!pergunta || enviando) return
    setErro(null)
    setTexto('')
    setHistorico((atual) => [...atual, criarMensagem('usuario', pergunta)])
    setEnviando(true)
    try {
      const resposta = await copilotApi.conversar({
        mensagem: pergunta,
        ...(oportunidadeId ? { oportunidadeId } : {}),
      })
      setHistorico((atual) => [
        ...atual,
        criarMensagem('copilot', resposta.resposta, {
          fontes: resposta.fontes,
          requerHumano: resposta.requerHumano,
        }),
      ])
    } catch (falha) {
      setErro(mensagemDeErro(falha))
    } finally {
      setEnviando(false)
    }
  }

  const aoSubmeter = (evento: FormEvent) => {
    evento.preventDefault()
    void enviar(texto)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="UniHub Copilot"
      description="Assistente virtual com base nas informações da vaga"
      size="lg"
    >
      <div className="flex flex-col gap-3">
        <div
          className="flex max-h-[45dvh] min-h-[16rem] flex-col gap-3 overflow-y-auto rounded-xl bg-slate-50/70 p-3"
          aria-live="polite"
        >
          {historico.map((mensagem) => (
            <div
              key={mensagem.id}
              className={cn(
                'flex items-start gap-2',
                mensagem.autor === 'usuario' ? 'flex-row-reverse' : 'flex-row',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                  mensagem.autor === 'usuario'
                    ? 'bg-brand-100 text-brand-700'
                    : 'bg-white text-brand-600 ring-1 ring-line',
                )}
              >
                {mensagem.autor === 'usuario' ? (
                  <UserRound className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </span>
              <div
                className={cn(
                  'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                  mensagem.autor === 'usuario'
                    ? 'rounded-tr-sm bg-brand-600 text-white'
                    : 'rounded-tl-sm border border-line bg-white text-ink',
                )}
              >
                <p className="whitespace-pre-line">{mensagem.texto}</p>
                {mensagem.fontes && mensagem.fontes.length > 0 && (
                  <p className="mt-2 text-xs opacity-80">
                    Fontes: {mensagem.fontes.join(' · ')}
                  </p>
                )}
                {mensagem.requerHumano && (
                  <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800">
                    Recomendamos confirmar esta informação com o responsável pela vaga ou com o
                    COPEX.
                  </p>
                )}
              </div>
            </div>
          ))}
          {enviando && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Spinner size="sm" /> Copilot está digitando…
            </div>
          )}
          <div ref={fimRef} />
        </div>

        {erro && <Alert tom="erro">{erro}</Alert>}

        <div className="flex flex-wrap gap-2">
          <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Sugestões:
          </span>
          {SUGESTOES.map((sugestao) => (
            <button
              key={sugestao}
              type="button"
              onClick={() => void enviar(sugestao)}
              disabled={enviando}
              className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-3 text-xs text-slate-600 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50"
            >
              {sugestao}
            </button>
          ))}
        </div>

        <form onSubmit={aoSubmeter} className="flex items-end gap-2">
          <label htmlFor={idCampo} className="sr-only">
            Sua pergunta
          </label>
          <Input
            id={idCampo}
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder="Digite sua pergunta…"
            disabled={enviando}
            className="flex-1"
          />
          <Button
            type="submit"
            loading={enviando}
            disabled={!texto.trim()}
            size="icon"
            aria-label="Enviar pergunta"
          >
            {!enviando && <SendHorizontal className="h-5 w-5" aria-hidden="true" />}
          </Button>
        </form>
        <p className="text-center text-[11px] text-slate-500">
          Respostas geradas por IA (MVP com adaptador simulado). Confirme sempre no edital oficial.
        </p>
      </div>
    </Modal>
  )
}
