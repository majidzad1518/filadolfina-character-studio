(function(w){'use strict';
w.FDPluginCodeSnippets=w.FDPluginCodeSnippets||[];
w.FDPluginCodeSnippets=w.FDPluginCodeSnippets.filter(x=>x.id!=='character_studio');
w.FDPluginCodeSnippets.push({id:'character_studio',toolId:'character_studio',label:'ساخت کاراکتر با API',description:'ساخت پروژه و افزودن لایه و استخوان با API واقعی استودیو',code:'const character = FDCharacterStudio.create({ name: "Hero", type: "player" });\nFDCharacterStudio.addLayer(character.id, { name: "Head", color: "#f0c9a0", x: 270, y: 70, w: 100, h: 110 });\nFDCharacterStudio.addBone(character.id, { name: "Root", x: 320, y: 320 });\nFDCharacterStudio.open();'});
})(window);
