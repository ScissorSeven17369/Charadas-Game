import { Accelerometer } from 'expo-sensors';

export enum MotionDirection {
  UP = 'UP',
  DOWN = 'DOWN',
  NONE = 'NONE'
}

export const startMotionDetection = (
  onMotion: (direction: MotionDirection) => void
) => {
  let subscription: any;
  
  const THRESHOLD = 1.5; // Ajusta según necesidad

  Accelerometer.setUpdateInterval(100);
  
  subscription = Accelerometer.addListener(({ y }) => {
    if (y > THRESHOLD) {
      onMotion(MotionDirection.UP);
    } else if (y < -THRESHOLD) {
      onMotion(MotionDirection.DOWN);
    }
  });

  return () => subscription && subscription.remove();
};