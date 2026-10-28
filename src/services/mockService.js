export async function loadMockCollection(fileName, rootKey) {
  let response
  try {
    response = await fetch(`/mocks/${fileName}.txt`, { cache: 'no-store' })
  } catch {
    throw new Error(`Não foi possível carregar o mock ${fileName}.`)
  }

  if (!response.ok) throw new Error(`Mock ${fileName} indisponível.`)

  let payload
  try {
    payload = JSON.parse(await response.text())
  } catch {
    throw new Error(`O mock ${fileName} contém JSON inválido.`)
  }

  const collection = payload?.[rootKey]
  if (!Array.isArray(collection))
    throw new Error(`O mock ${fileName} não contém o objeto ${rootKey}.`)
  return collection
}
