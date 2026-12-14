// Exemple : conversation animée, interruption et enchaînement.
(function(){
  var A = AnimPy, world = A.createWorld();
  var a = world.add(A.character({id:'mathis', x:600, y:910, scale:1.5, facing:0.4}));
  var b = world.add(A.character({id:'emma', x:1250, y:910, scale:1.45, facing:-0.4}));
  A.say(a, "Tu as vu ça ? C'est incroyable !", {start:0.5, duration:2.4, style:'joy', expression:'happy', gestures:true});
  A.play(b,'laughBody',{start:3, duration:2});
  A.say(b, "Arrête, tu vas me faire rougir.", {start:5.2, duration:2.3, style:'shy', expression:'shy'});
  A.playPair(a, b, 'holdHands', {start:8, duration:4, who:'a'});
  window.world = world; window.DURATION = 13;
})();
