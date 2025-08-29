import { pusherServer } from "@/lib/pusher";


export const sendMessage = async (message: string) => {
    try{
        pusherServer.trigger("chat_app","upcoming_message",{message})
    }catch(error:any)
    {
        throw new Error(error.massage)

    }
};
