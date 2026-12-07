import { getReceiverSocketId } from "../lib/socket";

export async function getUsersForSidebar(req,res){
    try {
        const loggedInUserId= req.user._id;
        const filteredUsers= await User.find({_id: {$ne: loggedInUserId}}).select("-clerkId");
        res.status(200).json(filteredUsers);
    } catch (error) {
        console.error("error in getUserForSidebar",error.message);
                res.status(500).json({message:"internal server error"});

    }
}

export async function getConversationsForSidebar(req,res){
    try {
        const loggedInUserId = req.user._id;
        const conversations= await Message.aggregate([
            //keep only the message i sent or rcved
            {$match: { $or: [{senderId : loggedInUserId },{receiverId:loggedInUserId}]}},
            {$group:{
                //thr parterner is the other person on the message(not me).
                _id:{$cond:[{$eq:["$senderId",loggedInUserId]},"$receiverId","$senderId"]},lastMessageAt:{$max:"$createdAt"},
            },},

//put the most recent conversation at the top
{$sort: {lastMessageAt:-1}},
//4.look up each partners's user profile (comes back as an arr)
{$lookup : {from: "users",localField: "_id", froeignField:"_id",as:"user"}},
//5.pull that profile out of the arr and make it the documennt

{$replaceRoot:{newRoot:{$first:"$user"}}},
//6. hide the private clerkid field from the result
{$project:{clerkId:0}

            },
        ]);
res.status(200).json(conversations);

    } catch (error) {
        console.error("error in getconversationfrosidebar",error.message);
        res.status(500).json({message:"internal server error"});

    }
}


export async function getMessage(req,res) {
    try {
        const {id:userToChatId}=req.params;
        const myId=req.user._id;
        const messages=await Message.find({
            $or:[{senderId:myId,receiverId:userToChatId},
                {senderId:userToChatId,receiverId:myId},
            ]
        }).sort({createdAt:1});
        res.status(200).json(messages);
    } catch (error) {
  console.error("error in getMessage",error.message);
        res.status(500).json({message:"internal server error"});
    }
}

export async function sendMessage(req,res){
try{
    const {text}=req.body;
    const {id: receivedId}=req.params;
    const senderId=req.user._id;

    let imageUrl;
    let videoUrl;
    if (req.file){
        if(!hasImageKitConfig()){
            return res.status(500).json({message: "media upload is not config"});

        }
    const url=await uploadChatMedia(req.file);
    if(req.file.mimetype.startsWith("video/")) videoUrl=url;
    else imageUrl=url;
}
const newMessage = new Message({
    senderId,receivedId,text,Image:imageUrl,video:videoUrl,
})
await newMessage.save();

const receiverSocketId=getReceiverSocketId(receivedId);

//only snd the msg in realtime if user is online
if (receiverSocketId){
    io.to(receiverSocketId).emit("newMessage", newMessage);
}


//todo realtime with socket io;

res.status(201).json(newMessage)

}
catch (error) {
        console.error("error in getconversationfrosidebar",error.message);
        res.status(500).json({message:"internal server error"});

    }
}