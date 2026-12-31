# Atalhos para classes
Ferramentas que já vêm com o Python e deixam as classes mais curtas.

## dataclass {dataclass}
Quando a classe só guarda dados, o `dataclass` escreve o `__init__`, o `__repr__` e a comparação.
```py
from dataclasses import dataclass, field
@dataclass
class Pedido:
    cliente: str
    pago: bool = False
    itens: list = field(default_factory=list)
p = Pedido("Ana")
p.itens.append("suco")
print(p)
```
- Os campos sem valor padrão vêm primeiro.
- Para listas e dicionários, use `field(default_factory=list)`: cada objeto ganha o seu.
- Com `@dataclass(frozen=True)`, os dados não podem ser mudados.
- Com `@dataclass(order=True)`, os objetos podem ser ordenados.

## Enum {enum}
Para uma lista fixa de opções:
```py
from enum import Enum
class Cor(Enum):
    VERDE = 1
    AMARELO = 2
print(Cor.VERDE.name, Cor.VERDE.value)
print(Cor(2))
for c in Cor:
    print(c.name)
```
Compare com `is`: `if cor is Cor.VERDE:`. Com `auto()`, os valores são numerados sozinhos.

## cache {cache}
O `cache`, do módulo `functools`, guarda as respostas de uma função. Quando ela é chamada de novo com o mesmo valor, a resposta sai na hora.
```py
from functools import cache
@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(80))
```
Use só em funções que devolvem sempre o mesmo resultado para o mesmo valor. Os valores recebidos precisam ser de tipos que não mudam, como número, texto e tupla.

## Outros do functools {functools}
| Nome | O que faz |
| `lru_cache(maxsize=100)` | Guarda só as respostas mais recentes |
| `partial(f, 2)` | Cria uma função com o primeiro valor já preenchido |
| `reduce(f, lista)` | Junta a lista em um valor só, de dois em dois |
| `wraps(f)` | Mantém o nome da função dentro de um decorador |
