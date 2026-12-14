// Exemple : arrivée, regards, dialogue, câlin tendre après une révélation. Définit window.world (utilisé par tools/render.py).
(function(){
  var A = AnimPy, world = A.createWorld();
  var hugo = world.add(A.character({id:'hugo', x:420,  y:910, scale:1.5, facing:0.3}));
  var lea  = world.add(A.character({id:'lea',  x:1300, y:910, scale:1.45, facing:-0.3}));
  A.play(hugo,'walk',{start:0.3, distance:360, duration:3});
  A.play(hugo,'stopGradually',{start:3.3, duration:0.8});
  A.lookAt(lea, hugo, {start:0.5, duration:3});
  A.say(hugo, "Léa, il faut que je te dise quelque chose.", {start:4.2, duration:2.6, expression:'worried', style:'shy', gestures:true});
  A.expression(lea,'surprised',{start:6.8,duration:1.2});
  A.say(lea, "Moi aussi, depuis le début…", {start:8.2, duration:2.2, expression:'shy', style:'shy'});
  A.playPair(hugo, lea, 'hug_afterRevelation', {start:11, duration:8});
  window.world = world; window.DURATION = 19.5;
})();
