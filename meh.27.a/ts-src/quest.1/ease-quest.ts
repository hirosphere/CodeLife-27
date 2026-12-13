import { st , ease , dd , Element , ef , each , key , ud , log , times } from "../meh/index.js" ;

namespace DM
{
	export type hsl = { hue : number , sat : number , light : number } ;


	export type HSL = ease < hsl > ;
}


namespace VM
{
	export class App
	{
		color = new HSLInput ( ease ( { hue : 90 , sat : 0.6 , light : 0.6 } ) ) ;
	}

	export class HSLInput
	{
		constructor ( iv : DM.HSL )
		{}
	}

	export class Input
	{
		constructor
		(
			public title : string ,
			public target : st.num ,
		)
		{}
	}
}


namespace VC
{
	export const App = () : Element =>
	{
		const vm = new VM.App ;

		return ef.article
		(
			{ class : "GC" , attrs : { tabIndex : 1 } } ,
			ef.h2 ( "Ease Quest" ) ,
			Quest () ,
		) ;
	}
	
	const Input = ( vm : VM.Input ) => ef.div
	(
		{ class : "GR" } ,
		ef.span ( vm.title ) ,
		ef.button ( { passive : { click : () => vm.target.$ = 0 } } , "= 0" ) ,
		ef.button ( { passive : { click : () => vm.target.$ /= 7 } } , "/= 7" ) ,
		ef.button ( { passive : { click : () => vm.target.$ -- } } , "--" ) ,
		ef.button ( { passive : { click : () => vm.target.$ ++ } } , "++" ) ,
		ef.button ( { passive : { click : () => vm.target.$ *= 13 } } , "*= 13" ) ,
		ef.span ( vm.target ) ,
	) ;

	const Quest = () =>
	{
		const num = ease ( 0 ) ;
		const str = ease ( "****" ) ;
		const bool_t = ease < boolean > ( false ) ;
		const row = ease ( [ 5 , 6 , 7 ] ) ;
		const bra = ease ( { h : 90 , s : 0.6 , l : 0.6 , ar : [ "eins" , "deux"  , "tri"] } ) ;

		num.mod ( v => v / 77 ) ;
		str.mod ( v => v + ".." ) ;

		bool_t.$ = true ;
		bool_t.$ = 0 != 0 ;
		bool_t.mod ( v => 0 === num.$ ) ;

		bra.h.$ += 10 ;

		return ef.div
		(
			{ class : "GC" } ,
			ef.div
			(
				{ class : "GR" } ,
				Input ( { title : "Number" , target : num } ) ,
			) ,
			ef.div
			(
				{ class : "GC" } ,
				ef.h3 ( "... ar.map" ) ,
				...row.renn.els.map ( ( m , i ) => Input ( { title : `Number ${ i }` , target : m } ) ) ,
			) ,
			ef.div
			(
				{ class : "GC" } ,
				ef.h3 ( "each ( row )" ),
				each ( row.renn , e => ef.li ( e ) )
			) ,
		) ;
	}
}

export const main = () : Element =>
{
	return VC.App (  ) ;
}
