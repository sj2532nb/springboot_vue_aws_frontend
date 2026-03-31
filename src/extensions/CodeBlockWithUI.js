import CodeBlock from '@tiptap/extension-code-block'
import hljs from 'highlight.js'

hljs.configure({
  ignoreUnescapedHTML: true,
})

export default CodeBlock.extend({
  addNodeView() {
    return ({ node, editor }) => {
      const container = document.createElement('div')

      // 헤더
      const header = document.createElement('div')
      header.className = 'code-header'

      const select = document.createElement('select')
      select.innerHTML = `
        <option value="javascript">JavaScript</option>
        <option value="java">Java</option>
      `

      // 현재 언어 반영
      select.value = node.attrs.language || 'javascript'

      // 언어 변경
      select.onchange = (e) => {
        const lang = e.target.value

        editor.commands.setCodeBlockLanguage(lang)

        setTimeout(() => {
          delete code.dataset.highlighted
          hljs.highlightElement(code)
        }, 0)
      }

      const button = document.createElement('button')
      button.innerText = '복사'

      button.onclick = () => {
        navigator.clipboard.writeText(node.textContent)
        button.innerText = '복사완료'
        setTimeout(() => (button.innerText = '복사'), 1500)
      }

      header.append(select, button)

      // 코드 영역
      const pre = document.createElement('pre')
      const code = document.createElement('code')

      code.textContent = node.textContent
      code.className = `language-${node.attrs.language || 'javascript'}`

      pre.appendChild(code)
      container.append(header, pre)

      return {
        dom: container,
        contentDOM: code,

        update(updatedNode) {
          if (updatedNode.type.name !== 'codeBlock') return false

          code.className = `language-${updatedNode.attrs.language || 'javascript'}`

          return true
        },
      }
    }
  },

  addAttributes() {
    return {
      language: {
        default: 'javascript', // ⭐ 기본값
      },
    }
  },

  renderHTML({ node }) {
    return [
      'pre',
      {},
      [
        'code',
        {
          class: `language-${node.attrs.language}`,
        },
        0,
      ],
    ]
  },

  addCommands() {
    return {
      // 기존 command 유지
      ...this.parent?.(),

      setCodeBlockLanguage:
        (language) =>
        ({ commands }) => {
          return commands.updateAttributes('codeBlock', {
            language,
          })
        },
    }
  },
})
