(function(w){'use strict';
  if(!w || !w.GameToolLibrary || typeof w.GameToolLibrary.registerLibraryTool!=='function'){
    throw new Error('کتابخانه ابزارهای Filadolfina بارگذاری نشده است؛ برنامه را از نشانی وب اجرا و دوباره تلاش کنید.');
  }
  if(!w.FDCharacterStudio || typeof w.FDCharacterStudio.open!=='function'){
    throw new Error('بخش میزکار استودیوی کاراکتر بارگذاری نشده است. فایل‌های workspace.js و engine.js را بررسی کنید.');
  }
  if(!w.GameToolLibrary.tools || !w.GameToolLibrary.tools.character_studio){
    w.GameToolLibrary.registerLibraryTool('character_studio',{
      label:'استودیوی کاراکتر',icon:'🎭',category:'طراحی و انیمیشن',
      description:'محیط حرفه‌ای طراحی دوبعدی، لایه‌ها، ریگینگ، Code Studio و تایم‌لاین یکپارچه.',
      w:260,h:100,text:'استودیوی کاراکتر',bg:'#263653',bgAlpha:1,actionType:'none'
    },{});
  }
  w.dispatchEvent(new CustomEvent('fd:character-studio-registered'));
})(window);
