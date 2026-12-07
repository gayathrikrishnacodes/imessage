import ImageKit, {toFile} from "@imagekit/nodejs";


const imagekit=new ImageKit({privateKey:process.env.ImageKit_PRIVATE_KEY});


function hasImageKitConfig(){
    return Boolean(process.env.ImageKit_PRIVATE_KEY)
}


//image.png image.png
//this helper makes a safe , unique filename for upload files

function createFileName(originalName= "upload"){
    const safeName= originalName.replace(/[^a-zA-Z0-9.Z-]/g,"-");
    return `chat-${Date.now()}-${safeName}`;

}

// upload image or vids to ImageKit
// @see https://imagekit.io/docs/api-reference/upload-file/upload-file

async function uploadChatMedia(file) {
    const fileName= createFileName(file.originalname);
    const result = await imagekit.files.upload({
        file:await toFile(file.buffer, fileName,{type:file.mimetype}),fileName,folder:"/chat",
    });
    return result.url;
}


export {uploadChatMedia,hasImageKitConfig};