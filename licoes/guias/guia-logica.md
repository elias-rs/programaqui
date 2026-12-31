# Lógica de programação
Programar é dizer ao computador, passo a passo, o que fazer. Ele segue as ordens ao pé da letra, na ordem em que você escreveu.

## Passos em ordem {passos}
- Um passo por vez, sem pular nada.
- Trocar dois passos de lugar pode mudar o resultado.
- Todo programa tem **entrada**, o que ele recebe, **trabalho**, o que ele faz, e **saída**, o que ele mostra.

| Receita | Programa |
| Ingredientes | Entrada |
| Modo de fazer | Trabalho |
| Bolo pronto | Saída |

Para achar um erro, siga os passos no papel, como se você fosse o computador.

## Decidir {decidir}
Uma condição é uma pergunta que só tem duas respostas: verdadeiro ou falso.
| Junção | Quando é verdadeira |
| `e` | As duas condições são verdadeiras |
| `ou` | Pelo menos uma é verdadeira |
| `não` | A condição é falsa |

*Se* a condição for verdadeira, faça uma coisa. *Se não*, faça outra.
```
se está chovendo:
    leve o guarda-chuva
se não:
    leve o boné
```

## Repetir {repetir}
- **Um número certo de vezes**: repita dez vezes.
- **Até dar certo**: repita enquanto a senha estiver errada.

Toda repetição precisa de um jeito de parar. Se a condição nunca muda, o programa não termina.

## Variáveis {variaveis}
Uma variável é um nome que guarda um valor. O valor pode mudar; o nome, não. Escolha nomes que digam o que está guardado: `total` é melhor que `x`.
| Ideia | Como funciona |
| Contador | Começa em zero e soma um a cada volta |
| Acumulador | Começa em zero e soma um valor a cada volta |
| Maior de todos | Guarda o primeiro e troca quando achar um maior |
| Trocar dois valores | Precisa de um terceiro lugar para guardar um deles |

O teste de mesa é uma tabela com uma coluna para cada variável. A cada passo, anote os valores.

## Do problema ao plano {plano}
- Entenda a pergunta: o que entra e o que deve sair?
- Divida em partes pequenas.
- Escreva os passos em português ou desenhe um fluxograma.
- Teste no papel, também com casos estranhos: vazio, zero, muito grande.
- Só então escreva o código.

No fluxograma, o retângulo é uma ação, o losango é uma pergunta e as setas mostram o caminho.
