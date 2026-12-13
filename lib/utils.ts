export { cn } from "cn"

export function truncateText(text: string, maxLength: number = 25){
    return text.length <= 25? text: `${text.substring(0,25)}...`
}