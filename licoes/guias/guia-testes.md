# Testes com unittest
Um teste confere sozinho se o código faz o que deveria. O `unittest` já vem com o Python.
```py
import unittest
def dobro(n):
    return n * 2
class TestaDobro(unittest.TestCase):
    def test_positivo(self):
        self.assertEqual(dobro(3), 6)
    def test_zero(self):
        self.assertEqual(dobro(0), 0)
unittest.main()
```
Cada função que começa com `test` é um teste. No resultado, um ponto quer dizer que passou, `F` é uma falha e `E` é um erro no código.

## Conferências {conferencias}
| Função | Passa quando |
| `assertEqual(a, b)` | Os dois são iguais |
| `assertNotEqual(a, b)` | São diferentes |
| `assertTrue(x)`, `assertFalse(x)` | É verdadeiro, ou falso |
| `assertIn(a, b)` | `a` está dentro de `b` |
| `assertIsNone(x)` | O valor é `None` |
| `assertAlmostEqual(a, b)` | São quase iguais: bom para números com vírgula |
| `assertRaises(ValueError)` | O bloco levanta esse erro |

```py
import unittest
class Testa(unittest.TestCase):
    def test_erro(self):
        with self.assertRaises(ValueError):
            int("abc")
unittest.main()
```

## Preparar cada teste {setup}
O `setUp` roda antes de cada teste, e o `tearDown`, depois. Assim, um teste não atrapalha o outro.

## O que testar {o-que}
- O caso comum.
- Os limites: vazio, zero, negativo, o primeiro e o último.
- O que deve dar erro.

## Rodar no seu computador {rodar}
Guarde os testes em arquivos que começam com `test` e use, na pasta do projeto:
```
python -m unittest
```
