use crate::wa::{Biquad, Kind};

// Published Orbital reference: orbDJXbuild/orbDJX, orbital-wellness 4a1e84f.
// The signal is mono here, before the KU100 spatializer and its room send.
pub struct SpatialCalibration {
    delay: [f32; 168],
    cursor: usize,
    lowpass: Biquad,
    peaks: [Biquad; 3],
    gain: f64,
    target_gain: f64,
    height: [f64; 3],
    target_height: [f64; 3],
    reflect_step: f64,
    height_step: f64,
}

impl SpatialCalibration {
    pub fn new() -> Self {
        let sr=48_000.0;
        let mut calibration=Self {
            delay:[0.0;168],cursor:0,
            lowpass:Biquad::new(Kind::Lowpass,6000.0,0.7071,0.0,sr),
            peaks:[
                Biquad::new(Kind::Peaking,8060.0,2.3,0.0,sr),
                Biquad::new(Kind::Peaking,7140.0,2.9,0.0,sr),
                Biquad::new(Kind::Peaking,4470.0,0.56,0.0,sr)
            ],
            gain:0.0,target_gain:0.0,height:[0.0;3],target_height:[0.0;3],
            reflect_step:1.0-(-1.0_f64/(sr*0.05)).exp(),
            height_step:1.0-(-8.0_f64/(sr*0.03)).exp(),
        };
        calibration.position([0.0,0.0,1.6]);
        calibration.gain=calibration.target_gain;
        calibration.height=calibration.target_height;
        calibration
    }
    pub fn position(&mut self,p:[f64;3]) {
        let distance=p[2].max(0.0);
        let up=((p[1]+10.0)/70.0).clamp(0.0,1.0);
        let down=((10.0-p[1])/60.0).clamp(0.0,1.0);
        self.target_gain=0.4466836*distance/(distance+0.6);
        self.target_height=[12.0*up,-15.0*down,4.5*(up-down)];
    }
    pub fn process(&mut self,block:&mut [f32;128]) {
        let mut echo=[0.0f32;128];
        for (dry,delayed) in block.iter().zip(echo.iter_mut()) {
            *delayed=self.delay[self.cursor];
            self.delay[self.cursor]=*dry;
            self.cursor=(self.cursor+1)%self.delay.len();
        }
        self.lowpass.run(&mut echo);
        for (dry,delayed) in block.iter_mut().zip(echo) {
            self.gain+=(self.target_gain-self.gain)*self.reflect_step;
            *dry+=delayed*(self.gain as f32);
        }
        for span in block.chunks_mut(8) {
            for ((filter,gain),target) in self.peaks.iter_mut().zip(&mut self.height).zip(self.target_height) {
                *gain+=(target-*gain)*self.height_step;
                if (target-*gain).abs()<1e-9 {*gain=target}
                filter.set_g(*gain);
                filter.run(span);
            }
        }
    }
}
