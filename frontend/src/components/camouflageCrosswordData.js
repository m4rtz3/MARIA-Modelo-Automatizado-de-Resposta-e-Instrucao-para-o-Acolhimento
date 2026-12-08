const GRID_ROWS = 14
const GRID_COLUMNS = 8
const COORDENADA = (row, column) => `${row}-${column}`

function entry(direction, row, column, answer, clue) {
  return {
    direcao: direction,
    linha: row,
    coluna: column,
    resposta: answer,
    dica: clue,
  }
}

const PASSATEMPO_CONFIGS = [
  [
    entry('horizontal', 0, 0, 'FLORESTA', 'Área extensa coberta por árvores'),
    entry('horizontal', 5, 0, 'PASSAGEM', 'Trecho que permite ir de um lugar a outro'),
    entry('horizontal', 7, 1, 'ODOR', 'Cheiro percebido pelo olfato'),
    entry('horizontal', 9, 0, 'CAVERNAS', 'Cavidades naturais em rochas'),
    entry('horizontal', 13, 0, 'TRAVESSA', 'Rua curta que liga duas vias'),
    entry('vertical', 0, 3, 'RAIZES', 'Partes da planta que a fixam e absorvem água'),
    entry('vertical', 0, 6, 'TOMATE', 'Fruto usado em saladas e molhos'),
    entry('vertical', 5, 1, 'AROMA', 'Cheiro, geralmente agradável'),
    entry('vertical', 5, 4, 'ABRIR', 'Destrancar ou separar'),
    entry('vertical', 5, 7, 'MIMOS', 'Carinhos e gestos de afeto'),
    entry('vertical', 9, 2, 'VIGIA', 'Pessoa encarregada de observar e proteger'),
    entry('vertical', 9, 5, 'NAVES', 'Embarcações de grande porte'),
  ],
  [
    entry('horizontal', 0, 0, 'FESTEJAR', 'Celebrar uma ocasião'),
    entry('horizontal', 5, 0, 'FLOREIRA', 'Recipiente usado para cultivar flores'),
    entry('horizontal', 7, 1, 'MESA', 'Móvel usado para refeições'),
    entry('horizontal', 9, 0, 'PORTARIA', 'Entrada ou setor de recepção de um prédio'),
    entry('horizontal', 13, 0, 'FLORESTA', 'Área extensa coberta por árvores'),
    entry('vertical', 0, 3, 'TALHER', 'Utensílio usado para comer'),
    entry('vertical', 0, 6, 'ACUCAR', 'Ingrediente que adoça o café'),
    entry('vertical', 5, 1, 'LIMAO', 'Fruta cítrica de sabor azedo'),
    entry('vertical', 5, 4, 'ETAPA', 'Fase de um processo'),
    entry('vertical', 5, 7, 'AROMA', 'Cheiro, geralmente agradável'),
    entry('vertical', 9, 2, 'REINO', 'Território governado por um monarca'),
    entry('vertical', 9, 5, 'RATOS', 'Pequenos roedores'),
  ],
  [
    entry('horizontal', 0, 0, 'GIRASSOL', 'Planta conhecida por sua grande flor amarela'),
    entry('horizontal', 5, 0, 'PASSEIOS', 'Caminhadas ou saídas de lazer'),
    entry('horizontal', 7, 1, 'ILHA', 'Porção de terra cercada de água'),
    entry('horizontal', 9, 0, 'PORTARIA', 'Entrada ou setor de recepção de um prédio'),
    entry('horizontal', 13, 0, 'FLORESTA', 'Área extensa coberta por árvores'),
    entry('vertical', 0, 3, 'APENAS', 'Somente; nada além de'),
    entry('vertical', 0, 6, 'OUTONO', 'Estação do ano entre o verão e o inverno'),
    entry('vertical', 5, 1, 'AMIGO', 'Pessoa com quem se tem uma relação de amizade'),
    entry('vertical', 5, 4, 'ETAPA', 'Fase de um processo'),
    entry('vertical', 5, 7, 'SENHA', 'Código usado para permitir acesso'),
    entry('vertical', 9, 2, 'RUBRO', 'De cor vermelha intensa'),
    entry('vertical', 9, 5, 'RATOS', 'Pequenos roedores'),
  ],
]

function prepararPassatempo(configuracao) {
  const palavras = configuracao.map((palavra) => ({
    ...palavra,
    resposta: palavra.resposta.toLocaleUpperCase('pt-BR'),
  }))
  const celulas = new Map()

  palavras.forEach((palavra) => {
    if (
      !palavra.dica
      || !['horizontal', 'vertical'].includes(palavra.direcao)
      || !/^[A-Z]+$/.test(palavra.resposta)
      || palavra.resposta.length < 4
    ) {
      throw new Error(`Entrada inválida no passatempo: ${palavra.resposta}`)
    }

    palavra.celulas = [...palavra.resposta].map((letra, indice) => {
      const linha = palavra.linha + (palavra.direcao === 'vertical' ? indice : 0)
      const coluna = palavra.coluna + (palavra.direcao === 'horizontal' ? indice : 0)
      if (linha >= GRID_ROWS || coluna >= GRID_COLUMNS) {
        throw new Error(`Palavra fora do tabuleiro: ${palavra.resposta}`)
      }

      const coordenada = COORDENADA(linha, coluna)
      const existente = celulas.get(coordenada)
      if (existente && existente !== letra) {
        throw new Error(`Letras incompatíveis no passatempo: ${coordenada}`)
      }
      celulas.set(coordenada, letra)
      return coordenada
    })
  })

  const entries = new Set(
    palavras.map((palavra) => `${palavra.direcao}:${palavra.celulas.join(',')}`)
  )
  for (const direcao of ['horizontal', 'vertical']) {
    for (let linha = 0; linha < GRID_ROWS; linha += 1) {
      for (let coluna = 0; coluna < GRID_COLUMNS; coluna += 1) {
        const coordenada = COORDENADA(linha, coluna)
        if (!celulas.has(coordenada)) continue

        const anterior = direcao === 'horizontal'
          ? COORDENADA(linha, coluna - 1)
          : COORDENADA(linha - 1, coluna)
        if (celulas.has(anterior)) continue

        const entrada = []
        let proximaLinha = linha
        let proximaColuna = coluna
        while (celulas.has(COORDENADA(proximaLinha, proximaColuna))) {
          entrada.push(COORDENADA(proximaLinha, proximaColuna))
          if (direcao === 'horizontal') proximaColuna += 1
          else proximaLinha += 1
        }

        if (entrada.length > 1 && !entries.has(`${direcao}:${entrada.join(',')}`)) {
          throw new Error(`Entrada sem dica no passatempo: ${entrada.join(',')}`)
        }
      }
    }
  }

  palavras.forEach((palavra) => {
    const cruzaOutraPalavra = palavra.celulas.some((coordinate) =>
      palavras.some((outra) =>
        outra.direcao !== palavra.direcao && outra.celulas.includes(coordinate)
      )
    )
    if (!cruzaOutraPalavra) {
      throw new Error(`Palavra sem cruzamento no passatempo: ${palavra.resposta}`)
    }
  })

  const inicios = new Map()
  palavras
    .slice()
    .sort((a, b) => a.linha - b.linha || a.coluna - b.coluna)
    .forEach((palavra) => {
      const inicio = COORDENADA(palavra.linha, palavra.coluna)
      if (!inicios.has(inicio)) inicios.set(inicio, inicios.size + 1)
      palavra.numero = inicios.get(inicio)
    })

  const prePreenchidas = new Map()
  palavras
    .filter((palavra) => palavra.direcao === 'horizontal')
    .forEach((palavra) => {
      const quantidade = palavra.resposta.length >= 6 ? 2 : 1
      for (let index = 0; index < quantidade; index += 1) {
        prePreenchidas.set(
          COORDENADA(palavra.linha, palavra.coluna + index),
          palavra.resposta[index]
        )
      }
    })

  return {
    palavras,
    celulas,
    prePreenchidas,
    horizontais: palavras.filter((palavra) => palavra.direcao === 'horizontal'),
    verticais: palavras.filter((palavra) => palavra.direcao === 'vertical'),
  }
}

export const PASSATEMPOS = PASSATEMPO_CONFIGS.map(prepararPassatempo)
export { GRID_COLUMNS, GRID_ROWS }

export function limparRespostas(passatempo) {
  return Object.fromEntries(passatempo.prePreenchidas)
}

export function alterarResposta(passatempo, respostas, coordenada, letra) {
  if (passatempo.prePreenchidas.has(coordenada)) return respostas
  return { ...respostas, [coordenada]: letra }
}
