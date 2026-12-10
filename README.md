# Expresso Natalino Itaúba 3D

Jogo 3D educacional de corrida do Papai Noel pelas ruas nevadas de **Itaúba - Mato Grosso**, saindo da **Escola Municipal Educandário** e passando por todos os bairros da cidade, com melhorias/personalização do trenó, controlador de velocidade, power-up Relógio Dourado, trilha sonora natalina sintetizada via Web Audio API e desafios de Língua Portuguesa e Matemática alinhados à **BNCC (1º ao 9º ano)**.

## Publicação na Vercel

O projeto já está configurado com `vercel.json` e função serverless em `api/itauba-route.ts`:

1. Importe o repositório na [Vercel](https://vercel.com/).
2. Mantenha as configurações detectadas automaticamente:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. *(Opcional)* Em **Settings → Environment Variables**, adicione `GEMINI_API_KEY` para ativar a consulta interativa com Google Maps no botão **Rota Real (Maps)**. Todo o jogo 3D, áudio natalino, desafios BNCC e links diretos para o Google Maps funcionam sem nenhuma variável obrigatória.
4. Clique em **Deploy**.
