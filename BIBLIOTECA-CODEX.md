# Biblioteca Virtual do GitHub como CODEX

Inventario interno nosso, quase o nosso proprio GitHub. Nao e copia do texto do GitHub: cada livro aberto tem a informacao completa, lida no codigo na fonte.

## Desenho aprovado

1. Casa no GitHub: este repositorio, site nas paginas do GitHub.
2. Robo verificador morando dentro: `verificador/ficha_completa.py`, rodando la em horario marcado e quando apertar, pelo arquivo de agendamento pronto no pedido do robo. Limite conferido: o conector recusa subir arquivo de agendamento com 403; o texto pronto fica no pedido para colar pela pagina ou pelo Claude.
3. Inventario gravado com data e hora: `dados/inventario.json`.
4. Ficha completa de cada livro: `dados/fichas.json`, para que serve, onde fica, quem usa, como usa, linguagem, ferramentas, desenho do fluxo, estado real com prova, categoria e nota dele guardada no aparelho.
5. Prateleira com capas por categoria, cor distinta em cada livro, vizinhos bem diferentes, contraste legivel, titulo sem letra orfa e o Pro sempre embaixo na familia Pro. Privados com cadeado, conteudo nao lido.
6. Busca e botao grande de atualizar pegando dado real do GitHub na hora.
7. Livro aberto com ficha inteira e botao de abrir no GitHub, caixa de copiar pronta.
8. Cruzamento alimentando o CODEX: `dados/codex.json`, projeto, categoria, temas, ferramentas e estado, para o CODEX dizer qual ferramenta casa com cada projeto.

## Fluxo

Entrada: robo le cada repositorio na fonte. Pecas: apresentacao, arvore de arquivos e linguagens viram ficha. Saida: prateleira, livro aberto e codex.json. Biblioteca diz o que cada projeto e por dentro, EXTRATOR guarda as ferramentas, CODEX cruza os dois.

## Estado provado

Primeira ficha completa conferida em 31 de dezembro de 2026: 37 livros, 27 publicos, 10 privados com cadeado, 17 texto completo, 10 texto curto, nenhum publico sem texto.
