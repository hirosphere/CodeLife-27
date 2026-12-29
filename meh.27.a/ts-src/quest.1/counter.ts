import { ease , ef , Node } from "../meh/index.js" ;

export const Counter = () : Node =>
{
	const count = ease ( 0 ) ;

	return ef.div
	(
		{ style : { display : "flex" , gap : "1em" } } ,
		ef.button ( { passive : { click : () => count.$ ++ } } , "+" ) ,
		ef.span ( count ) ,
	) ;
}

