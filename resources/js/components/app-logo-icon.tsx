import type { SVGAttributes } from 'react';

/** Árvore de Natal: logo do Cantinho da Raquel (cores fixas, combina em fundo claro ou escuro). */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="7 1.5 50 58"
            xmlns="http://www.w3.org/2000/svg"
        >
            <rect
                x="28.5"
                y="50"
                width="7"
                height="8"
                rx="1.5"
                fill="#8a5a3b"
            />
            <path d="M32 26 9 52h46z" fill="#5f9150" />
            <path d="M32 17 13 40h38z" fill="#76a862" />
            <path d="M32 9 18 28h28z" fill="#8fc078" />
            <circle cx="22" cy="47" r="2.6" fill="#e04b33" />
            <circle cx="41" cy="45" r="2.6" fill="#e6c64a" />
            <circle cx="30" cy="36" r="2.4" fill="#e6c64a" />
            <circle cx="38" cy="31" r="2.2" fill="#e04b33" />
            <circle cx="27" cy="24" r="2" fill="#e04b33" />
            <path
                d="m32 2.5 1.9 3.9 4.3.6-3.1 3 .7 4.3L32 12.3l-3.8 2 .7-4.3-3.1-3 4.3-.6z"
                fill="#f2c94c"
            />
        </svg>
    );
}
