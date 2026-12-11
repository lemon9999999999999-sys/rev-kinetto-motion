window.K = window.K || {};
K.PALETTES = {
  studio: [
    ["#ff4f1f","#ffd2c2","#0a0a0b"],["#1f3bff","#b9c4ff","#ffffff"],["#0a0a0b","#4a4a52","#ff4f1f"],
    ["#00c48c","#c3f5e4","#06281f"],["#ffb800","#fff0c2","#2b1d00"],["#ff3d8b","#ffd0e2","#2e0516"],
    ["#7a4dff","#dccfff","#ffffff"],["#f1ece4","#d9cfbf","#0a0a0b"]
  ],
  mono: [
    ["#0a0a0b","#3a3a40","#ffffff"],["#f5f5f7","#cfcfd6","#0a0a0b"],["#8e8e96","#d9d9de","#0a0a0b"],
    ["#1d1d20","#6e6e76","#ffffff"],["#ffffff","#e5e5ea","#0a0a0b"],["#2c2c30","#9a9aa3","#ffffff"]
  ],
  sunset: [
    ["#ff5e3a","#ffd36b","#2b0a00"],["#ff2d6f","#ffb08a","#ffffff"],["#6a11cb","#ff7eb3","#ffffff"],
    ["#ff9a3c","#fff1c9","#3a1500"],["#d1103a","#ff8f70","#ffffff"],["#2b1055","#d8559a","#ffffff"]
  ],
  ocean: [
    ["#0077ff","#a5e1ff","#ffffff"],["#00b3a4","#c4fff4","#00231f"],["#0a2a66","#5b8cff","#ffffff"],
    ["#00d1ff","#e1faff","#002b36"],["#3a2bff","#a99dff","#ffffff"],["#0c7c59","#9ff2cf","#ffffff"]
  ]
};
K.PRESETS = [
  { id:"carousel", name:"Carousels", count:48, cam:620 },
  { id:"ring",     name:"Rings",     count:36, cam:760 },
  { id:"grid",     name:"Grids",     count:52, cam:760 },
  { id:"roll",     name:"Rolls",     count:30, cam:700 },
  { id:"field",    name:"Fields",    count:44, cam:520 },
  { id:"reveal",   name:"Reveals",   count:38, cam:760 },
  { id:"trail",    name:"Trails",    count:26, cam:640 }
];
K.WORDS = ["Carousels","Rings","Grids","Rolls","Fields","Reveals","Trails","1,900+ fonts","10 transitions","4K · 60 FPS","MP4 · WebM","MCP ready"];
K.FORMATS = [
  ["MP4","H.264, up to 4K"],["WebM","VP9 with alpha"],["9:16","Stories & Reels"],["1:1","Feed posts"],["16:9","Portfolios & decks"],["60 FPS","Butter smooth"]
];
K.FAQ = [
  ["Do I need an account to try it?","No. Open the editor as a guest, drop in your work and export a 720p MP4. Projects stay on your device until you create a free account."],
  ["What can I drop in?","Pictures, screenshots and short clips. The preset keeps its movement and your media takes the place of the placeholder cards."],
  ["How does the MCP connection work?","Connect your AI agent to Kinetto through MCP. It builds the sequence inside the editor from your assets and brief, while you stay in charge of the direction."],
  ["Which formats can I export?","MP4 on every plan, and WebM with transparency on Pro. Pro exports go up to 4K at 60 FPS with no monthly cap."],
  ["Can I get a refund?","Yes. Every first payment is fully refundable within 14 days, no questions asked."]
];
K.MCP_LINES = [
  ["d","# agent connected to kinetto-mcp"],
  ["p","> brief: launch film for the Aurora case study, 12s, calm, premium"],
  ["","→ create_project name=\"Aurora launch\" ratio=16:9"],
  ["ok","✓ project created"],
  ["","→ add_shot preset=rings/orbit-03 media=assets/aurora-*.png"],
  ["ok","✓ 8 images mapped to the ring"],
  ["","→ add_text \"Aurora\" font=\"Inter Tight\" in=rise out=fade"],
  ["ok","✓ title animated"],
  ["","→ add_shot preset=reveals/flip-grid-02 transition=push"],
  ["ok","✓ 2 shots joined, 12.0s total"],
  ["","→ export quality=4k fps=60 format=mp4"],
  ["ok","✓ ready — waiting for your approval"]
];
