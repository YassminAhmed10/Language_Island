// Fun sound effects system for kids - COMPLETE VERSION
const Sound = {
  _enabled: true,
  _ctx: null,
  _initialized: false,
  
  _init() {
    if (this._initialized) return;
    
    try {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
      
      const resumeAudio = () => {
        if (this._ctx && this._ctx.state === 'suspended') {
          this._ctx.resume().then(() => {
            console.log('🎵 Audio context resumed!');
          }).catch(err => {
            console.log('⚠️ Could not resume audio:', err);
          });
        }
        document.removeEventListener('click', resumeAudio);
        document.removeEventListener('touchstart', resumeAudio);
        document.removeEventListener('keydown', resumeAudio);
      };
      
      document.addEventListener('click', resumeAudio);
      document.addEventListener('touchstart', resumeAudio);
      document.addEventListener('keydown', resumeAudio);
      
      this._initialized = true;
      console.log('🎵 Sound system initialized!');
    } catch (e) {
      console.log('⚠️ Web Audio not supported - using silent mode');
      this._initialized = true;
    }
  },
  
  // Pop sound - for clicks
  pop() {
    if (!this._enabled) return;
    this._init();
    
    try {
      if (!this._ctx || this._ctx.state === 'suspended') {
        if (this._ctx && this._ctx.state === 'suspended') {
          this._ctx.resume();
        }
        return;
      }
      
      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      osc.connect(gain);
      gain.connect(this._ctx.destination);
      
      osc.frequency.value = 600 + Math.random() * 300;
      osc.type = 'sine';
      
      const now = this._ctx.currentTime;
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      
      osc.start(now);
      osc.stop(now + 0.15);
    } catch (e) {
      // Silent fail
    }
  },
  
  // Match sound - for returning/back navigation
  match() {
    if (!this._enabled) return;
    this._init();
    
    try {
      if (!this._ctx || this._ctx.state === 'suspended') {
        if (this._ctx) this._ctx.resume();
        return;
      }
      
      const notes = [659, 523]; // Descending notes for "back"
      const now = this._ctx.currentTime;
      
      notes.forEach((freq, i) => {
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.connect(gain);
        gain.connect(this._ctx.destination);
        
        osc.frequency.value = freq;
        osc.type = 'sine';
        
        const startTime = now + i * 0.08;
        gain.gain.setValueAtTime(0.15, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);
        
        osc.start(startTime);
        osc.stop(startTime + 0.12);
      });
    } catch (e) {
      // Silent fail
    }
  },
  
  // Navigation sound - when going to a new page
  navGo() {
    if (!this._enabled) return;
    this._init();
    
    try {
      if (!this._ctx || this._ctx.state === 'suspended') {
        if (this._ctx) this._ctx.resume();
        return;
      }
      
      const notes = [523, 659, 784]; // Ascending notes for "going"
      const now = this._ctx.currentTime;
      
      notes.forEach((freq, i) => {
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.connect(gain);
        gain.connect(this._ctx.destination);
        
        osc.frequency.value = freq;
        osc.type = 'sine';
        
        const startTime = now + i * 0.06;
        gain.gain.setValueAtTime(0.12, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);
        
        osc.start(startTime);
        osc.stop(startTime + 0.1);
      });
    } catch (e) {
      // Silent fail
    }
  },
  
  // Unlock sound - happy melody
  unlock() {
    if (!this._enabled) return;
    this._init();
    
    try {
      if (!this._ctx || this._ctx.state === 'suspended') {
        if (this._ctx) this._ctx.resume();
        return;
      }
      
      const notes = [523, 659, 784, 1047];
      const now = this._ctx.currentTime;
      
      notes.forEach((freq, i) => {
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.connect(gain);
        gain.connect(this._ctx.destination);
        
        osc.frequency.value = freq;
        osc.type = 'sine';
        
        const startTime = now + i * 0.15;
        gain.gain.setValueAtTime(0.15, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2);
        
        osc.start(startTime);
        osc.stop(startTime + 0.2);
      });
    } catch (e) {
      // Silent fail
    }
  },
  
  // Locked sound - error sound
  locked() {
    if (!this._enabled) return;
    this._init();
    
    try {
      if (!this._ctx || this._ctx.state === 'suspended') {
        if (this._ctx) this._ctx.resume();
        return;
      }
      
      const now = this._ctx.currentTime;
      
      const osc1 = this._ctx.createOscillator();
      const gain1 = this._ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(this._ctx.destination);
      osc1.frequency.value = 300;
      osc1.type = 'square';
      gain1.gain.setValueAtTime(0.1, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc1.start(now);
      osc1.stop(now + 0.15);
      
      const osc2 = this._ctx.createOscillator();
      const gain2 = this._ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(this._ctx.destination);
      osc2.frequency.value = 200;
      osc2.type = 'square';
      gain2.gain.setValueAtTime(0.08, now + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc2.start(now + 0.15);
      osc2.stop(now + 0.3);
    } catch (e) {
      // Silent fail
    }
  },
  
  // Win sound - ascending melody
  win() {
    if (!this._enabled) return;
    this._init();
    
    try {
      if (!this._ctx || this._ctx.state === 'suspended') {
        if (this._ctx) this._ctx.resume();
        return;
      }
      
      const melody = [523, 587, 659, 784, 880, 784, 880, 1047];
      const now = this._ctx.currentTime;
      
      melody.forEach((freq, i) => {
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.connect(gain);
        gain.connect(this._ctx.destination);
        
        osc.frequency.value = freq;
        osc.type = 'sine';
        
        const startTime = now + i * 0.1;
        gain.gain.setValueAtTime(0.12, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
        
        osc.start(startTime);
        osc.stop(startTime + 0.15);
      });
    } catch (e) {
      // Silent fail
    }
  },
  
  // Hover sound - short high note
  hover() {
    if (!this._enabled) return;
    this._init();
    
    try {
      if (!this._ctx || this._ctx.state === 'suspended') {
        if (this._ctx) this._ctx.resume();
        return;
      }
      
      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      osc.connect(gain);
      gain.connect(this._ctx.destination);
      
      osc.frequency.value = 1200 + Math.random() * 300;
      osc.type = 'sine';
      
      const now = this._ctx.currentTime;
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      
      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {
      // Silent fail
    }
  },
  
  // Chime sound - for reading completion and notifications
  chime() {
    if (!this._enabled) return;
    this._init();
    
    try {
      if (!this._ctx || this._ctx.state === 'suspended') {
        if (this._ctx) this._ctx.resume();
        return;
      }
      
      const notes = [523, 659];
      const now = this._ctx.currentTime;
      
      notes.forEach((freq, i) => {
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.connect(gain);
        gain.connect(this._ctx.destination);
        osc.frequency.value = freq;
        osc.type = 'sine';
        const startTime = now + i * 0.1;
        gain.gain.setValueAtTime(0.1, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);
        osc.start(startTime);
        osc.stop(startTime + 0.15);
      });
    } catch (e) {
      // Silent fail
    }
  },
  
  // Toggle sound on/off
  toggle() {
    this._enabled = !this._enabled;
    return this._enabled;
  }
};

// Auto-initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  Sound._init();
});