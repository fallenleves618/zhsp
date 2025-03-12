export const useEncryption = ()  => {
    const encode = (path:string) => {
        console.log('encodepath', path)
        return btoa(path)
    }

    const decode = (path:string) => {
        console.log('decodepath', path)
        return atob(path)
    }

    return {
        encode,
        decode
    }
}

