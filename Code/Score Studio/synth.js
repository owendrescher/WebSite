/* Shared live/offline synthesis: quieter upper register, gentle attacks, bounded mix. */
(function(root){
  const registerGain=freq=>Math.max(.18,Math.min(1,(660/Math.max(1,freq))**.7));
  function master(context,volume){
    const gain=context.createGain(),limiter=context.createDynamicsCompressor(),headroom=context.createGain();
    gain.gain.value=volume;limiter.threshold.value=-6;limiter.knee.value=6;
    limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.08;
    headroom.gain.value=.7;gain.connect(limiter);limiter.connect(headroom);headroom.connect(context.destination);return gain;
  }
  function note(context,destination,{freq,time,duration,velocity,wave}){
    const oscillator=context.createOscillator(),filter=context.createBiquadFilter(),gain=context.createGain();
    oscillator.type=wave;oscillator.frequency.value=freq;
    filter.type='lowpass';filter.frequency.value=Math.max(1100,Math.min(3200,freq*2.5));filter.Q.value=.5;
    const peak=Math.min(.16,velocity/127*.13)*registerGain(freq);
    const end=time+duration,attack=Math.min(.012,duration*.2),release=Math.min(.03,duration*.3);
    gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(peak,time+attack);
    gain.gain.setValueAtTime(peak,end-release);gain.gain.linearRampToValueAtTime(0,end);
    oscillator.connect(filter);filter.connect(gain);gain.connect(destination);
    oscillator.start(time);oscillator.stop(end);
    oscillator.addEventListener('ended',()=>{oscillator.disconnect();filter.disconnect();gain.disconnect();},{once:true});
    return oscillator;
  }
  root.Synth={registerGain,master,note};
})(window);
