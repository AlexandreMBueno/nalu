# 🌊 NALU: Big Wave Hawai‘i

![NALU](docs/cover.jpg)

Jogo 3D de surfe em ondas gigantes, direto no navegador.

**▶ Jogar: https://alexandrembueno.github.io/nalu/**

Quatro praias (Waikīkī, Pipeline, Pe‘ahi "Jaws" e Pele's Night), tubos, aéreos, juízes e baterias de três ondas. Tem 12 desafios com estrelas, pranchas para liberar, modo infinito, foto do melhor momento e controles de toque no celular. Em português e inglês. A onda, as ilhas, os surfistas e a música são gerados por código, em WebGL2 e Web Audio, sem bibliotecas.

## Controles

| Tecla | Ação |
|---|---|
| ← / → | Subir / descer a parede da onda |
| ↑ | Agachar e ganhar velocidade |
| ↓ | Frear para entrar no tubo |
| Espaço | Aéreo perto da crista; no ar, ← / → giram, ↓ dá backflip e ↑ segura a prancha |
| Shift | Mana, com a barra acima da metade |
| C / P / R / M | Câmera / pausa / recomeçar / som |

**Som** (mar e efeitos) e **Música** têm botões separados no menu e na pausa, ou use as teclas M e N. A tecla H esconde o placar.

Se o jogo ficar lento, mude **Gráficos** para Médio ou Leve no menu. O FPS aparece no canto superior direito.

Precisa de um navegador com WebGL2 (aceleração gráfica ativada). Melhor com teclado.

## Rodar localmente

```bash
node server.js
```

Depois abra http://localhost:5000. O jogo fica na pasta `docs/`, que o GitHub Pages publica.
