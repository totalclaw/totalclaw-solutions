const verifyInterval=30000
export const verificationDue=(job,now=Date.now())=>now-(job.verifiedAt??job.submittedAt??-Infinity)>=verifyInterval

export function pollDelay(job,interval,ready,now=Date.now()){
  const nextPoll=(job.checkedAt??(ready?0:job.submittedAt)??0)+interval
  const nextVerification=(job.verifiedAt??job.submittedAt??-Infinity)+verifyInterval
  return Math.max(0,Math.min(nextPoll,nextVerification)-now)
}
