import { useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import {
  alterarResposta,
  GRID_COLUMNS,
  GRID_ROWS,
  limparRespostas,
  PASSATEMPOS,
} from './camouflageCrosswordData.js'

const CHAVE = (linha, coluna) => `${linha}-${coluna}`

export default function CamouflageCrossword({ onSair }) {
  const [indicePassatempo, setIndicePassatempo] = useState(0)
  const [palavraSelecionada, setPalavraSelecionada] = useState(0)
  const [celulaSelecionada, setCelulaSelecionada] = useState(null)
  const [verificado, setVerificado] = useState(false)
  const preparado = PASSATEMPOS[indicePassatempo]
  const [respostas, setRespostas] = useState(() => limparRespostas(preparado))
  const campos = useRef({})
  const cliquesTitulo = useRef({ quantidade: 0, temporizador: null })

  const palavraAtiva = preparado.palavras[palavraSelecionada]

  function selecionarCelula(chave) {
    setCelulaSelecionada(chave)
    const candidatas = preparado.palavras
      .map((palavra, indice) => ({ palavra, indice }))
      .filter(({ palavra }) => palavra.celulas.includes(chave))

    if (!candidatas.length) return
    const atualIncluiCelula = preparado.palavras[palavraSelecionada]?.celulas.includes(chave)
    const outra = candidatas.find(({ indice }) => indice !== palavraSelecionada)
    const proxima = atualIncluiCelula && outra
      ? outra
      : candidatas.find(({ indice }) => indice === palavraSelecionada) || candidatas[0]
    setPalavraSelecionada(proxima.indice)
  }

  function focarCelula(chave, indicePreferido = palavraSelecionada) {
    setCelulaSelecionada(chave)
    const palavraPreferida = preparado.palavras[indicePreferido]
    if (!palavraPreferida?.celulas.includes(chave)) {
      const primeiraPalavra = preparado.palavras.findIndex((palavra) => palavra.celulas.includes(chave))
      if (primeiraPalavra !== -1) setPalavraSelecionada(primeiraPalavra)
    } else {
      setPalavraSelecionada(indicePreferido)
    }
    campos.current[chave]?.focus()
  }

  function navegarPara(chave, deslocamento) {
    const indiceDaPalavra = palavraAtiva.celulas.includes(chave)
      ? palavraSelecionada
      : preparado.palavras.findIndex((palavra) => palavra.celulas.includes(chave))
    const palavra = preparado.palavras[indiceDaPalavra]
    if (!palavra) return
    const indiceAtual = palavra.celulas.indexOf(chave)
    const proxima = palavra.celulas[indiceAtual + deslocamento]
    if (proxima) focarCelula(proxima, indiceDaPalavra)
  }

  function moverPelaGrade(chave, linhaDelta, colunaDelta) {
    const [linha, coluna] = chave.split('-').map(Number)
    let proximaLinha = linha + linhaDelta
    let proximaColuna = coluna + colunaDelta
    while (
      proximaLinha >= 0
      && proximaLinha < GRID_ROWS
      && proximaColuna >= 0
      && proximaColuna < GRID_COLUMNS
    ) {
      const proxima = CHAVE(proximaLinha, proximaColuna)
      if (preparado.celulas.has(proxima)) {
        focarCelula(proxima)
        return
      }
      proximaLinha += linhaDelta
      proximaColuna += colunaDelta
    }
  }

  function alterarLetra(chave, valor) {
    if (preparado.prePreenchidas.has(chave)) return
    const letra = valor.toLocaleUpperCase('pt-BR').replace(/[^A-Z]/g, '').slice(-1)
    setRespostas((atuais) => alterarResposta(preparado, atuais, chave, letra))
    setVerificado(false)
    if (letra) navegarPara(chave, 1)
  }

  function lidarComTecla(evento, chave) {
    const movimentos = {
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
    }
    if (movimentos[evento.key]) {
      evento.preventDefault()
      moverPelaGrade(chave, ...movimentos[evento.key])
      return
    }

    if (evento.key === 'Backspace') {
      evento.preventDefault()
      if (preparado.prePreenchidas.has(chave)) return
      if (respostas[chave]) {
        setRespostas((atuais) => ({ ...atuais, [chave]: '' }))
        setVerificado(false)
      } else {
        navegarPara(chave, -1)
      }
      return
    }

    if (/^[a-z]$/i.test(evento.key)) {
      evento.preventDefault()
      alterarLetra(chave, evento.key)
    }
  }

  function verificarRespostas() {
    setVerificado(true)
  }

  function limpar() {
    setRespostas(limparRespostas(preparado))
    setVerificado(false)
  }

  function novoPassatempo() {
    const novoIndice = (indicePassatempo + 1) % PASSATEMPOS.length
    const novoPreparado = PASSATEMPOS[novoIndice]
    setIndicePassatempo(novoIndice)
    setRespostas(limparRespostas(novoPreparado))
    setPalavraSelecionada(0)
    setCelulaSelecionada(null)
    setVerificado(false)
    window.requestAnimationFrame(() => {
      campos.current[novoPreparado.palavras[0].celulas[0]]?.focus()
    })
  }

  function lidarComCliqueNoTitulo() {
    const cliques = cliquesTitulo.current
    cliques.quantidade += 1
    window.clearTimeout(cliques.temporizador)
    if (cliques.quantidade === 3) {
      cliques.quantidade = 0
      onSair()
      return
    }
    cliques.temporizador = window.setTimeout(() => {
      cliques.quantidade = 0
    }, 850)
  }

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-[#f3f4f6] text-[#171717]"
      style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
    >
      <header className="border-b-2 border-black bg-white px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="grid size-10 place-items-center border-2 border-black text-xl font-bold">
              #
            </span>
            <div>
              <button
                type="button"
                onClick={lidarComCliqueNoTitulo}
                className="text-left text-xl font-bold tracking-tight sm:text-2xl"
                aria-label="Palavras Cruzadas"
              >
                Palavras Cruzadas
              </button>
              <p className="text-xs uppercase tracking-[0.16em] text-gray-600">
                Passatempo diário
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-gray-600 sm:block">
              Passatempo {indicePassatempo + 1} de {PASSATEMPOS.length}
            </span>
            <button
              type="button"
              onClick={onSair}
              aria-label="Voltar para a MARIA"
              title="Voltar"
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-black"
            >
              <ArrowLeft aria-hidden="true" size={14} />
              Voltar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(260px,340px)]">
        <section aria-label="Tabuleiro de palavras cruzadas">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold">Palavras Cruzadas</h1>
              <p className="text-sm text-gray-600">Selecione uma casa e complete as palavras.</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={verificarRespostas}
                className="border border-black bg-black px-3 py-2 text-sm font-semibold text-white hover:bg-gray-800"
              >
                Verificar respostas
              </button>
              <button
                type="button"
                onClick={limpar}
                className="border border-gray-500 bg-white px-3 py-2 text-sm font-semibold hover:bg-gray-100"
              >
                Limpar
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label="Grade de palavras cruzadas"
            className="mx-auto grid aspect-[4/7] w-full max-w-[400px] grid-cols-8 border-2 border-black bg-black"
          >
            {Array.from({ length: GRID_ROWS * GRID_COLUMNS }, (_, indice) => {
              const linha = Math.floor(indice / GRID_COLUMNS)
              const coluna = indice % GRID_COLUMNS
              const chave = CHAVE(linha, coluna)
              const ativa = preparado.celulas.has(chave)
              if (!ativa) {
                return <div key={chave} aria-hidden="true" className="border border-black bg-[#262626]" />
              }

              const letraCorreta = preparado.celulas.get(chave)
              const valor = respostas[chave] || ''
              const selecionada = celulaSelecionada === chave
              const letraFixa = preparado.prePreenchidas.has(chave)
              const pertenceAPalavra = palavraAtiva.celulas.includes(chave)
              const estadoResposta = verificado
                ? (valor === letraCorreta ? 'bg-[#dcfce7]' : 'bg-[#fee2e2]')
                : (pertenceAPalavra ? 'bg-[#e5e7eb]' : 'bg-white')
              const numero = preparado.palavras.find(
                (palavra) => palavra.linha === linha && palavra.coluna === coluna
              )?.numero

              return (
                <div
                  key={chave}
                  className={`relative min-h-0 min-w-0 border border-black ${estadoResposta} ${
                    selecionada ? 'z-10 ring-2 ring-inset ring-black' : ''
                  }`}
                >
                  {numero && (
                    <span className="pointer-events-none absolute left-0.5 top-0 text-[9px] leading-none">
                      {numero}
                    </span>
                  )}
                  <input
                    ref={(elemento) => {
                      campos.current[chave] = elemento
                    }}
                    type="text"
                    inputMode="text"
                    maxLength={1}
                    autoComplete="off"
                    spellCheck={false}
                    readOnly={letraFixa}
                    aria-label={`Linha ${linha + 1}, coluna ${coluna + 1}${letraFixa ? ', letra fixa' : ''}${valor ? `, ${valor}` : ''}`}
                    value={valor}
                    onFocus={() => setCelulaSelecionada(chave)}
                    onClick={() => selecionarCelula(chave)}
                    onChange={(evento) => alterarLetra(chave, evento.target.value)}
                    onKeyDown={(evento) => lidarComTecla(evento, chave)}
                    className="size-full min-h-0 min-w-0 border-0 bg-transparent p-0 pt-1 text-center text-base font-bold uppercase outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-black sm:text-xl"
                  />
                </div>
              )
            })}
          </div>

          {verificado && (
            <p role="status" className="mx-auto mt-3 max-w-[480px] text-sm text-gray-700">
              Verde indica letra correta; vermelho indica letra incorreta ou em branco.
            </p>
          )}
        </section>

        <aside className="space-y-4">
          <section className="border-2 border-black bg-white p-4">
            <h2 className="mb-3 border-b border-gray-300 pb-2 font-bold">Horizontais</h2>
            <ol className="space-y-2">
              {preparado.palavras.map((palavra, indice) => palavra.direcao === 'horizontal' && (
                <li key={`${palavra.direcao}-${palavra.numero}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setPalavraSelecionada(indice)
                      focarCelula(palavra.celulas[0], indice)
                    }}
                    aria-pressed={palavraSelecionada === indice}
                    className={`w-full px-2 py-1 text-left text-sm ${
                      palavraSelecionada === indice ? 'bg-gray-200 font-semibold' : 'hover:bg-gray-100'
                    }`}
                  >
                    <span className="mr-2 font-bold">{palavra.numero}.</span>
                    {palavra.dica}
                  </button>
                </li>
              ))}
            </ol>
          </section>

          <section className="border-2 border-black bg-white p-4">
            <h2 className="mb-3 border-b border-gray-300 pb-2 font-bold">Verticais</h2>
            <ol className="space-y-2">
              {preparado.palavras.map((palavra, indice) => palavra.direcao === 'vertical' && (
                <li key={`${palavra.direcao}-${palavra.numero}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setPalavraSelecionada(indice)
                      focarCelula(palavra.celulas[0], indice)
                    }}
                    aria-pressed={palavraSelecionada === indice}
                    className={`w-full px-2 py-1 text-left text-sm ${
                      palavraSelecionada === indice ? 'bg-gray-200 font-semibold' : 'hover:bg-gray-100'
                    }`}
                  >
                    <span className="mr-2 font-bold">{palavra.numero}.</span>
                    {palavra.dica}
                  </button>
                </li>
              ))}
            </ol>
          </section>

          <button
            type="button"
            onClick={novoPassatempo}
            className="w-full border-2 border-black bg-white px-4 py-3 text-sm font-semibold hover:bg-gray-100"
          >
            Novo passatempo
          </button>
          {verificado && (
            <p role="status" className="text-sm text-gray-700">
              Confira as casas verdes e ajuste as demais letras.
            </p>
          )}
        </aside>
      </main>
    </div>
  )
}
