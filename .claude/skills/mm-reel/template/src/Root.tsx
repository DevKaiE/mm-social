import { Composition } from 'remotion'
import vo from './vo.json'
// Point this import at the reel being made (one file per reel in src/reels/).
import { Reel } from './reels/title-race'
export const Root = () => <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={Math.round(vo.total * 30)} />
