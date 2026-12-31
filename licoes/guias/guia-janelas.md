# Janelas com tkinter
O `tkinter` já vem com o Python no Windows. No Linux, instale o pacote `python3-tk`. Todo programa com janela tem o mesmo começo e o mesmo fim:
```py
import tkinter as tk
janela = tk.Tk()
janela.title("Meu programa")
janela.geometry("320x200")
tk.Label(janela, text="Olá!").pack()
janela.mainloop()
```

## Peças {pecas}
| Peça | Para que serve | Opções mais usadas |
| `Label` | Mostrar texto ou imagem | `text`, `font`, `bg`, `fg`, `image` |
| `Button` | Fazer algo no clique | `text`, `command`, `state` |
| `Entry` | Caixa de uma linha | `width`, `show` |
| `Text` | Caixa de várias linhas | `width`, `height` |
| `Checkbutton` | Marcar ou desmarcar | `text`, `variable`, `command` |
| `Radiobutton` | Escolher uma opção | `text`, `value`, `variable` |
| `Listbox` | Lista de itens | `height`, `width` |
| `Scale` | Escolher um número arrastando | `from_`, `to`, `orient`, `command` |
| `Frame` | Juntar peças | `bg`, `padx`, `pady` |
| `Canvas` | Desenhar | `width`, `height`, `bg` |
| `Menu` | Barra de menus | `tearoff` |

Para mudar uma peça que já está na tela, use `config`: `aviso.config(text="Pronto")`.

## Ler e escrever nas caixas {caixas}
| | `Entry` | `Text` |
| Ler | `caixa.get()` | `area.get("1.0", "end-1c")` |
| Escrever | `caixa.insert(0, "oi")` | `area.insert("1.0", "oi")` |
| Limpar | `caixa.delete(0, "end")` | `area.delete("1.0", "end")` |

O valor lido é sempre texto. Para fazer contas, use `int` ou `float`.

## Organizar com pack {pack}
O `pack` empilha as peças, na ordem em que aparecem.
| Opção | O que faz |
| `side` | De que lado encostar: `top`, `bottom`, `left` ou `right` |
| `padx`, `pady` | Espaço dos lados e em cima e embaixo |
| `fill` | Esticar em `x`, em `y` ou nos dois, com `both` |
| `expand=True` | Ficar com o espaço que sobra |

## Organizar com grid {grid}
```py
import tkinter as tk
janela = tk.Tk()
tk.Label(janela, text="Nome").grid(row=0, column=0)
tk.Entry(janela).grid(row=0, column=1, sticky="ew")
janela.columnconfigure(1, weight=1)
janela.mainloop()
```
O `sticky` usa as letras `n`, `s`, `e` e `w`, os pontos cardeais em inglês. O `columnspan` ocupa mais de uma coluna. Não misture `pack` e `grid` no mesmo dono.

## Variáveis ligadas à tela {variaveis}
`StringVar`, `IntVar`, `DoubleVar` e `BooleanVar` guardam um valor e avisam a tela quando ele muda. Use `get` para ler e `set` para mudar.

## Teclas e mouse {eventos}
```py
import tkinter as tk
janela = tk.Tk()
t = tk.Label(janela, text="Aperte uma tecla")
t.pack(padx=40, pady=30)
janela.bind("<Key>", lambda ev: t.config(text=ev.keysym))
janela.mainloop()
```
| Nome | Quando acontece |
| `<Return>`, `<Escape>`, `<space>` | Enter, Esc e barra de espaço |
| `<Left>`, `<Right>`, `<Up>`, `<Down>` | Setas |
| `<Control-s>` | Ctrl e S juntos |
| `<Key>` | Qualquer tecla: veja qual em `ev.keysym` |
| `<Button-1>` | Clique do botão esquerdo: `ev.x` e `ev.y` |
| `<Motion>` | O mouse se mexeu |

## Tempo {tempo}
`janela.after(1000, funcao)` chama a função daqui a mil milissegundos. Para repetir, a função agenda ela mesma. Nunca use `time.sleep` em um programa com janela: a tela congela.

## Avisos {avisos}
```py
import tkinter as tk
from tkinter import messagebox
janela = tk.Tk()
def pergunta():
    if messagebox.askyesno("Sair", "Quer mesmo sair?"):
        janela.destroy()
tk.Button(janela, text="Sair", command=pergunta).pack(padx=40, pady=30)
janela.mainloop()
```
Há também `showinfo`, `showwarning` e `showerror`.

## Escolher arquivos {arquivos}
`filedialog.askopenfilename()` devolve o caminho do arquivo escolhido, e `filedialog.asksaveasfilename()`, o caminho para salvar. Os dois devolvem um texto vazio se a pessoa cancelar.

## Diferenças neste programa {aqui}
A janela das lições é uma versão própria do `tkinter`, feita para rodar aqui dentro. O mesmo código funciona no Python do seu computador, onde a aparência segue o sistema. Aqui, o `filedialog` pede só o nome do arquivo.
