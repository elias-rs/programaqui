# Jogos com Canvas
O `Canvas` é a área de desenho do `tkinter`. O ponto `0, 0` fica no canto de cima, à esquerda. O `x` cresce para a direita, e o `y`, para baixo.

## Desenhar {desenhar}
| Função | O que recebe |
| `create_rectangle` | Canto de cima e canto de baixo |
| `create_oval` | Os dois cantos do quadro em volta |
| `create_line` | Dois ou mais pontos |
| `create_polygon` | Três ou mais pontos |
| `create_text` | O centro, e `text=` |
| `create_image` | O centro, e `image=` |

Todas aceitam `fill`, `outline`, `width` e `tags`, e devolvem um número que identifica o item.

## Mexer no que já existe {mexer}
| Função | O que faz |
| `tela.move(item, dx, dy)` | Anda a partir de onde está |
| `tela.coords(item)` | Diz onde está |
| `tela.coords(item, x1, y1, x2, y2)` | Põe em um lugar exato |
| `tela.itemconfig(item, fill="red")` | Muda a aparência |
| `tela.delete(item)` | Apaga. Com `"all"`, apaga tudo |

## O laço do jogo {laco}
```py
import tkinter as tk
janela = tk.Tk()
tela = tk.Canvas(janela, width=300, height=160, bg="#10243a")
tela.pack()
bola = tela.create_oval(10, 70, 30, 90, fill="gold")
vx = 4
def quadro():
    global vx
    tela.move(bola, vx, 0)
    x1, _, x2, _ = tela.coords(bola)
    if x1 <= 0 or x2 >= 300:
        vx = -vx
    janela.after(30, quadro)
quadro()
janela.mainloop()
```

## Colisão {colisao}
```py
def toca(a, b):
    return a[0] < b[2] and a[2] > b[0] and a[1] < b[3] and a[3] > b[1]
print(toca((0, 0, 10, 10), (5, 5, 20, 20)))
```
Cada caixa é `(esquerda, cima, direita, baixo)`, como o `coords` devolve. Entre círculos, compare a distância dos centros com a soma dos raios, usando `math.dist`.

## Pulo {pulo}
Guarde a velocidade vertical. No pulo, ela começa negativa, para cima. A cada quadro, some a gravidade. Ao chegar no chão, zere.

## Som {som}
`janela.bell()` toca o aviso do sistema. Para criar um som, escreva um arquivo `.wav` com o módulo `wave`:
```py
import math, struct, wave
dados = b""
for i in range(1600):
    valor = int(9000 * math.sin(2 * math.pi * 880 * i / 8000))
    dados += struct.pack("<h", valor)
with wave.open("moeda.wav", "wb") as arq:
    arq.setnchannels(1)
    arq.setsampwidth(2)
    arq.setframerate(8000)
    arq.writeframes(dados)
```
| Função | O que define |
| `setnchannels(1)` | Um canal: mono |
| `setsampwidth(2)` | Dois bytes por amostra |
| `setframerate(8000)` | Oito mil amostras por segundo |
| `writeframes(dados)` | Grava o som |

Aqui no programa, aperte **Ouvir** ao lado do arquivo criado. No Windows, o módulo `winsound` toca arquivos `.wav`: `winsound.PlaySound("moeda.wav", winsound.SND_ASYNC)`.

## Entregar o jogo {entregar}
O PyInstaller junta o programa e o Python em um arquivo só:
```
pip install pyinstaller
pyinstaller --onefile --windowed --add-data dados:dados jogo.py
```
O resultado fica na pasta `dist`. Gere no Windows a versão de Windows, e no Linux, a de Linux.
