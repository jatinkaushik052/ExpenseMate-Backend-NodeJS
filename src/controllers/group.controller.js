const Group = require("../models/Group");

const createGroup = async (req, res) => {
  try {

    const {
      groupName,
      description,
      currency,
      approvalRule,
    } = req.body;

    if (!groupName) {
      return res.status(400).json({
        success: false,
        message: "Group name is required.",
      });
    }

    const owner = req.user.id;

    const members = [
  {
    user: owner,
    role: "OWNER",
  },
];

    const group = await Group.create({
      groupName,
      description,
      currency,
      approvalRule,
      owner,
      members,
    });

    res.status(201).json({
      success: true,
      message: "Group created successfully.",
      data: group,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};
const getMyGroups = async (req, res) => {

    try {

        const userId = req.user.id;

       const groups = await Group.find({
  "members.user": userId,
})
        .populate("owner","name email")
       .populate("members.user", "name email")

        res.status(200).json({

            success:true,

            count:groups.length,

            data:groups

        });

    } catch (error) {

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};
const getGroupById = async (req, res) => {

    try {

        const { groupId } = req.params;

        const userId = req.user.id;

        const group = await Group.findById(groupId)
            .populate("owner","name email")
            .populate("members","name email");

        if(!group){

            return res.status(404).json({

                success:false,

                message:"Group not found."

            });

        }

      const isMember = group.members.some(
  member => member.user._id.toString() === userId
);

        if(!isMember){

            return res.status(403).json({

                success:false,

                message:"You are not authorized to access this group."

            });

        }

        res.status(200).json({

            success:true,

            data:group

        });

    } catch (error) {

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};
module.exports = {
  createGroup,
  getMyGroups,
  getGroupById
};