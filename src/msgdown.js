const defaultTokens = {
  bold: { delimiter: '*', tag: 'strong' },
  italic: { delimiter: '/', tag: 'em' },
  underline: { delimiter: '_', tag: 'u' },
  strike: { delimiter: '~', tag: 'del' },
  code: { delimiter: '`', tag: 'code' },
  sup: { delimiter: '^', tag: 'sup' },
  sub: { delimiter: '¡', tag: 'sub' }
}

const openTag = tag => `<${tag}>`
const closeTag = tag => `</${tag}>`
const encloseTag = (text, tag) => `${openTag(tag)}${text}${closeTag(tag)}`

module.exports = (text, tokens = defaultTokens) => {
  tokens = Object.assign({}, defaultTokens, tokens)
  let html = ''
  let index = 0

  const consumeChar = () => {
    html += text[index]
    index++
  }
  const delimiters = Object.values(tokens).map(token => token.delimiter)
  const isEscape = () => text[index] === '\\' &&
    (text[index + 1] === '\\' || delimiters.includes(text[index + 1]))

  const consumeToken = token => {
    index++
    if (text[index] === ' ') {
      html += token.delimiter
      consumeChar()
      return
    }

    let content = ''
    while (index < text.length && text[index] !== token.delimiter) {
      if (isEscape()) index++
      content += text[index++]
    }

    if (index === text.length || !content) {
      // Keep unmatched or empty tokens literal, as before.
      html += token.delimiter + content
      while (index < text.length) {
        if (isEscape()) index++
        consumeChar()
      }
    } else {
      html += encloseTag(content, token.tag)
      index++
    }
  }

  while (index < text.length) {
    const charCurrent = text[index]
    if (isEscape()) {
      index++
      consumeChar()
    } else if (charCurrent === tokens.bold.delimiter) {
      consumeToken(tokens.bold)
    } else if (charCurrent === tokens.italic.delimiter) {
      consumeToken(tokens.italic)
    } else if (charCurrent === tokens.underline.delimiter) {
      consumeToken(tokens.underline)
    } else if (charCurrent === tokens.strike.delimiter) {
      consumeToken(tokens.strike)
    } else if (charCurrent === tokens.code.delimiter) {
      consumeToken(tokens.code)
    } else if (charCurrent === tokens.sup.delimiter) {
      consumeToken(tokens.sup)
    } else if (charCurrent === tokens.sub.delimiter) {
      consumeToken(tokens.sub)
    } else {
      consumeChar()
    }
  }

  return html
}
