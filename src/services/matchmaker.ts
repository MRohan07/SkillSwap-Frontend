import { User, MatchScoreResult } from '../types';

export function calculateSkillMatch(currentUser: User, peer: User): MatchScoreResult {
  if (!currentUser || !peer || currentUser.id === peer.id) {
    return {
      score: 0,
      isMutual: false,
      canTeachThem: [],
      theyCanTeachYou: [],
      mutualSkillsCount: 0,
      sameCollege: false,
      explanation: 'Same user',
    };
  }

  // Normalize strings for matching
  const myTeachSkills = currentUser.teachSkills || [];
  const myLearnSkills = currentUser.learnSkills || [];
  const peerTeachSkills = peer.teachSkills || [];
  const peerLearnSkills = peer.learnSkills || [];

  const myTeach = myTeachSkills.map((s) => s.trim().toLowerCase());
  const myLearn = myLearnSkills.map((s) => s.trim().toLowerCase());
  const peerTeach = peerTeachSkills.map((s) => s.trim().toLowerCase());
  const peerLearn = peerLearnSkills.map((s) => s.trim().toLowerCase());

  // What I can teach peer (peer wants to learn)
  const canTeachThem: string[] = [];
  myTeachSkills.forEach((skill) => {
    const sLower = skill.trim().toLowerCase();
    if (peerLearn.some((pl) => pl.includes(sLower) || sLower.includes(pl))) {
      canTeachThem.push(skill);
    }
  });

  // What peer can teach me (I want to learn)
  const theyCanTeachYou: string[] = [];
  peerTeachSkills.forEach((skill) => {
    const sLower = skill.trim().toLowerCase();
    if (myLearn.some((ml) => ml.includes(sLower) || sLower.includes(ml))) {
      theyCanTeachYou.push(skill);
    }
  });

  const isMutual = canTeachThem.length > 0 && theyCanTeachYou.length > 0;
  const currentCollege = (currentUser.college || '').trim().toLowerCase();
  const peerCollege = (peer.college || '').trim().toLowerCase();
  const sameCollege = currentCollege.length > 0 && currentCollege === peerCollege;

  let baseScore = 40;

  if (isMutual) {
    baseScore = 100;
  } else if (canTeachThem.length > 0 || theyCanTeachYou.length > 0) {
    baseScore = 65 + (canTeachThem.length + theyCanTeachYou.length) * 5;
  }

  if (sameCollege && !isMutual) {
    baseScore += 5;
  }

  // Cap score at 100
  const finalScore = Math.min(100, Math.max(10, baseScore));

  // Build explanation
  let explanation = '';
  if (isMutual) {
    explanation = `100% Mutual Skill Exchange: You can teach ${canTeachThem.join(', ')} to ${peer.name}, and ${peer.name} can teach ${theyCanTeachYou.join(', ')} to you for 0 credits!`;
  } else if (theyCanTeachYou.length > 0) {
    explanation = `${peer.name} can teach you ${theyCanTeachYou.join(', ')}. Perfect for booking a 1-on-1 live class or exploring their recorded courses.`;
  } else if (canTeachThem.length > 0) {
    explanation = `You have skills ${peer.name} is looking for (${canTeachThem.join(', ')}). You can teach them to earn credits!`;
  } else {
    explanation = `Compatible student in ${peer.course || 'tech'} at ${peer.college || 'campus'}. Connect to expand your peer network.`;
  }

  return {
    score: finalScore,
    isMutual,
    canTeachThem,
    theyCanTeachYou,
    mutualSkillsCount: canTeachThem.length + theyCanTeachYou.length,
    sameCollege,
    explanation,
  };
}

export function rankPeers(currentUser: User, allUsers: User[]): { user: User; match: MatchScoreResult }[] {
  if (!currentUser || !Array.isArray(allUsers)) return [];
  return allUsers
    .filter((u) => u && u.id !== currentUser.id && u.status === 'active')
    .map((user) => ({
      user,
      match: calculateSkillMatch(currentUser, user),
    }))
    .sort((a, b) => {
      // Prioritize mutual matches first, then score
      if (a.match.isMutual && !b.match.isMutual) return -1;
      if (!a.match.isMutual && b.match.isMutual) return 1;
      return b.match.score - a.match.score;
    });
}
