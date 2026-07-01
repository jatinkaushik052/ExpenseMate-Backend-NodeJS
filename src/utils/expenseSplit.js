/**
 * =====================================================
 * Equal Split
 * =====================================================
 */

const calculateEqualSplit = (amount, participants) => {
  const totalParticipants = participants.length;

  // Convert amount into paisa to avoid floating point issues
  const totalAmountInPaisa = Math.round(amount * 100);

  const baseShare = Math.floor(totalAmountInPaisa / totalParticipants);

  let remaining = totalAmountInPaisa % totalParticipants;

  return participants.map((participant) => {
    let share = baseShare;

    if (remaining > 0) {
      share += 1;
      remaining--;
    }

    return {
      user: participant.user,
      shareAmount: share / 100,
      percentage: 0,
    };
  });
};

/**
 * =====================================================
 * Unequal Split
 * =====================================================
 */

const calculateUnequalSplit = (amount, participants) => {
  let total = 0;

  participants.forEach((participant) => {
    total += Number(participant.shareAmount);
  });

  if (Number(total.toFixed(2)) !== Number(amount.toFixed(2))) {
    throw new Error("Sum of shareAmount must be equal to total amount.");
  }

  return participants.map((participant) => ({
    user: participant.user,
    shareAmount: Number(participant.shareAmount),
    percentage: 0,
  }));
};

/**
 * =====================================================
 * Percentage Split
 * =====================================================
 */

const calculatePercentageSplit = (amount, participants) => {
  let totalPercentage = 0;

  participants.forEach((participant) => {
    totalPercentage += Number(participant.percentage);
  });

  if (totalPercentage !== 100) {
    throw new Error("Total percentage must be exactly 100.");
  }

  return participants.map((participant) => ({
    user: participant.user,
    percentage: Number(participant.percentage),
    shareAmount: Number(
      ((amount * participant.percentage) / 100).toFixed(2)
    ),
  }));
};

module.exports = {
  calculateEqualSplit,
  calculateUnequalSplit,
  calculatePercentageSplit,
};