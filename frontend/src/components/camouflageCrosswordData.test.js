import assert from 'node:assert/strict'
import test from 'node:test'
import {
  alterarResposta,
  GRID_COLUMNS,
  GRID_ROWS,
  limparRespostas,
  PASSATEMPOS,
} from './camouflageCrosswordData.js'

test('cada passatempo é uma grade cruzada com respostas de comprimentos variados', () => {
  assert.equal(PASSATEMPOS.length, 3)

  PASSATEMPOS.forEach(({ palavras, celulas }) => {
    assert.equal(GRID_ROWS, 14)
    assert.equal(GRID_COLUMNS, 8)
    assert.equal(palavras.length, 12)
    assert.ok(palavras.filter((palavra) => palavra.resposta.length >= 6).length >= 3)

    palavras.forEach((palavra) => {
      assert.ok(palavra.resposta.length >= 4)
      assert.ok(palavra.celulas.some((coordenada) =>
        palavras.some((outra) =>
          outra.direcao !== palavra.direcao && outra.celulas.includes(coordenada)
        )
      ))
    })

    assert.equal(celulas.size, 57)
  })
})

test('preserva letras iniciais fixas ao editar e limpar as respostas', () => {
  PASSATEMPOS.forEach((passatempo) => {
    const iniciais = limparRespostas(passatempo)
    const coordenadaFixa = passatempo.prePreenchidas.keys().next().value
    const coordenadaEditavel = [...passatempo.celulas.keys()].find(
      (coordenada) => !passatempo.prePreenchidas.has(coordenada)
    )

    assert.equal(
      alterarResposta(passatempo, iniciais, coordenadaFixa, 'Z'),
      iniciais
    )

    const editadas = alterarResposta(passatempo, iniciais, coordenadaEditavel, 'Z')
    assert.equal(editadas[coordenadaEditavel], 'Z')
    assert.deepEqual(limparRespostas(passatempo), iniciais)
  })
})
