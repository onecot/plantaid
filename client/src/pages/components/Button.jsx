import { Link, useNavigate } from "react-router"

export default function Button(props) {
    // props.buttonName
    // props.buttonIcon
    // props.textColor
    // props.bgColor
    // props.hoverBgColor
    // props.borderColor
    // props.link

    const navigate = useNavigate()

    function handleNavigate() {
        console.log("Button is clicked!")
        if(props.link) navigate(props.link)
    }

    return (
        props.buttonIcon ?
        <button onClick={handleNavigate}
            className={`inline-flex flex-row items-center gap-2 cursor-pointer px-4 h-10 rounded-lg transition-all ${props.textColor ? props.textColor : ""} ${props.bgColor ? props.bgColor : ""} ${props.hoverBgColor ? props.hoverBgColor : ""} ${props.borderColor ? `border ${props.borderColor}` : ""} ${props.moreOptions ? props.moreOptions : ""}`}>
                <span className={`p-1 ${props.textColor ? props.textColor : ""}`}>{props.buttonIcon}</span>
                {props.buttonName}
            </button>
            :
        <button onClick={handleNavigate}
            className={`cursor-pointer px-6 h-10 rounded-lg transition-all ${props.textColor ? props.textColor : ""} ${props.bgColor ? props.bgColor : ""} ${props.hoverBgColor ? props.hoverBgColor : ""} ${props.borderColor ? `border ${props.borderColor}` : ""} ${props.moreOptions ? props.moreOptions : ""}`}>
                {props.buttonName}
            </button>
    )
}