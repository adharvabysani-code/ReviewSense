# ReviewSense: Product Review Sentiment Analyzer

An AI tool that reads customer reviews, labels the sentiment (positive, negative, neutral) and the topic
(shipping, quality, price, service, defect/safety), and puts urgent problems first.

## Team
- Bysani Adharva: Project Leader & Tester
- Thammishetti Vignesh: Information Researcher
- Kalikota Shiva Teja: Data Expert
- Gandham Santi Sri Laasya: Prototype Builder / Coder
- B. Shashikala: Designer

## Run it
Open `index.html` in a browser. Everything runs locally; no review text is sent anywhere.
To host it for free, upload `index.html` to GitHub Pages.

## Files
- `index.html`   the website (model + data included in one file)
- `model.js`     the NLP engine: text cleaning, Naive Bayes classifiers, sarcasm check, priority rules
- `gen_data.js`  builds the labeled data (`data.json`): 1,100 synthetic training reviews, 90 hand-written test reviews
- `eval.js`      runs the test: `node gen_data.js && node eval.js`
- `template.html`, `build.js`   rebuild the site: `node build.js`

## Results (90 hand-written test reviews)
Sentiment accuracy 87.8%, topic F1 84.2%. Sarcastic reviews caught: 83% and 88% on two small sets.
The training data is synthetic, so a real shop's reviews will score lower until the model is retrained on them.
