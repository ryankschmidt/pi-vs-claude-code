import { createServer, type Socket } from "node:net";

/** One Unix socket per agent on this host. The messaging service learns the sender from the kernel peer credentials, records
 * the message with that real sender in Absurd, and acknowledges only after the record is written. */
export interface MessageRecord { record(sender: { uid: number; pid: number }, body: string): Promise<string> }

export function listenForAgent(socketPath: string, peer: (s: Socket) => { uid: number; pid: number }, store: MessageRecord) {
  return createServer((s) => {
    s.on("data", async (chunk) => {
      const id = await store.record(peer(s), chunk.toString("utf8"));
      s.write(JSON.stringify({ ack: id }) + "\n");
    });
  }).listen(socketPath);
}
