import { Composition } from 'remotion'
import vo from './vo.json'
import { Reel } from './reels/coenen'
export const Root = () => <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={Math.round(vo.total * 30)} />
