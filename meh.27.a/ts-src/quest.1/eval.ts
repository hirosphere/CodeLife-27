import { State , st , ease , Renn , Order , Mel , dd , ef , each , ud , log } from "../meh/index.js" ;

export { State , st , Renn , Mel } ;

namespace vm
{
	export class Eval
	{
		public code = st.ent ( "this.input.$" ) ;
		public output = st.ent ( "[ output ]" ) ;
		public input = st.ent ( "御茶ノ水,秋葉原,浅草橋" ) ;

		public exec () : void
		{
			try
			{
				this.output.$ = eval ( this.code.$ ) ;
			}
			catch ( exc )
			{
				this.output.$ = String ( exc ) ;
			}
		}
	}
}



const Eval = ( vm : vm.Eval ) =>
{
	return ef.div
	(
		{  } ,
		ef.div
		(
			{ class : "GC" } ,
			Edit ( vm.code , "15em" , vm ) ,
			Edit ( vm.output , "5em" , vm ) ,
			Edit ( vm.input , "5em" , vm ) ,
		)
	) ;
}

const Edit = ( text : st.str , height : string = "" , vm : vm.Eval ) : Mel =>
{
	const keydown = ( ev : KeyboardEvent ) : void =>
	{
		const tx = ev.target ;
		if ( ! ( tx instanceof HTMLTextAreaElement ) )  return ;

		text.$ = tx.value ;

		if ( ( ev.altKey || ev.ctrlKey ) && ev.key == "]" )
		{
			tx.setRangeText
			(
				"\t" ,
				tx.selectionStart ,
				tx.selectionEnd ,
				"end"
			) ;

			ev.preventDefault () ;
		}

		if ( ( ev.altKey || ev.ctrlKey ) && ev.key == "Enter" )
		{
			vm.exec () ;
			ev.preventDefault () ;
		}
	}

	const style : dd.style =
	{
		height : height ,
		fontFamily : "monospace" ,
		tabSize : "4ex" ,
		color : "hsl( 0 , 10% , 18% )"
	}

	return ef.textarea ( { style , props : { value : text } , active : { keydown } } ) ;
}



export const EvalApp = () : Mel =>
{
	return ef.article
	(
		{ class : "GC" } ,
		ef.h2 ( "Eval" ) ,
		Eval ( new vm.Eval ) ,
	) ;
}
