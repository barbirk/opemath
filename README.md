# OpéMath

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An interactive, bilingual (English/French) web application designed to teach the **order of operations** in mathematics to children aged 10+.

![OpéMath Screenshot](https://via.placeholder.com/800x400?text=Op%C3%A9Math+Screenshot)

## 🎯 About

OpéMath makes learning the order of operations engaging and intuitive through 10 progressive mini-games. Using visual, interactive techniques like traffic metaphors, color coding, step-by-step visualizations, and physical world analogies, children can master mathematical concepts in a fun and supportive environment.

## ✨ Features

- 🎮 **10 Progressive Mini-Games** — From basic concepts to advanced practice
- 🌍 **Bilingual Support** — English and French language support
- 🏆 **Progress Tracking** — Earn stars as you complete games
- 📱 **Responsive Design** — Works on desktop, tablet, and mobile
- 🎨 **Child-Friendly UI** — Colorful, engaging interface with emojis
- 💾 **Local Progress** — Saves progress in browser localStorage
- 🎊 **Celebrations** — Confetti animations for achievements

## 🎮 Games Included

1. **Math Traffic System** — Learn operation priority via traffic metaphor
2. **Cover Trick** — Cover parts of expression to focus on one operation at a time
3. **Color Code It!** — Visual color coding for operation types
4. **Why the Rule Exists** — Demonstrates why consistent order matters
5. **Find the First Op!** — Identify the first operation to perform
6. **Step Ladder** — Step-by-step problem solving visualization
7. **Same Level Rule** — Left-to-right for same-priority operations
8. **Candy Groups** — Physical world analogy for multiplication-then-addition
9. **Quick Practice!** — Rapid-fire practice problems
10. **Memory Match** — Match rules with their examples

## 🚀 Getting Started

Since this is a pure frontend application with no build step, you can run it in several ways:

### Option 1: Open Directly
Simply open `index.html` in your browser:
```bash
open index.html
```

### Option 2: Using Python
```bash
python -m http.server 8080
# Then visit http://localhost:8080
```

### Option 3: Using Node.js (npx)
```bash
npx serve .
# Then visit the URL shown in terminal
```

## 🛠️ Technology Stack

- **Frontend**: Vanilla JavaScript (ES6+)
- **Styling**: CSS3 with CSS Variables (custom properties)
- **Fonts**: Google Fonts (Fredoka One, Nunito)
- **Storage**: localStorage for progress persistence
- **No Build Tools**: Direct file serving, no bundlers or transpilers

## 📁 Project Structure

```
operations-order/
├── index.html          # Single-page application shell
├── app.js              # Core app: routing, state, UI shell, confetti
├── games.js            # All 10 mini-game renderers and logic
├── lang.js             # Bilingual content (English + French)
├── style.css           # Complete design system and component styles
├── service-worker.js   # PWA service worker
├── manifest.json       # PWA manifest
├── README.md           # This file
└── LICENSE             # MIT License
```

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

The app uses modern ES6+ features and CSS custom properties.

## 🤝 Contributing

Contributions are welcome! This is an educational project aimed at helping children learn mathematics. Please feel free to submit issues or pull requests.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with 💜 for young learners everywhere
- Inspired by the need for engaging math education tools
- Thanks to all contributors and testers

---

**Happy Learning!** 🎓✨
