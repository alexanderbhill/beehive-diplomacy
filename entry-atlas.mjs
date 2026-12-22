// Worker entry: the redesigned site (atlas/) handles its pages and files;
// everything else, including POST /api/feedback, goes to the original Worker.
import existing from "./src/worker.js";
import { attachAtlas } from "./atlas/atlas.mjs";

export default attachAtlas(existing);
