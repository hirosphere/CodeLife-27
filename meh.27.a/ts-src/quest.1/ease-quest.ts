import { Life , State , st , Order , ease , dd , Element , ef , each , key , ud , log , times } from "../meh/index.js" ;
import { _COM_ } from "../meh/model/life.js";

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
		{ class : "GR  AC" } ,
		ef.span ( vm.title ) ,
		ef.button ( { passive : { click : () => vm.target.$ = 0 } } , "= 0" ) ,
		ef.button ( { passive : { click : () => vm.target.$ /= 7 } } , "/= 7" ) ,
		ef.button ( { passive : { click : () => vm.target.$ -- } } , "--" ) ,
		ef.button ( { passive : { click : () => vm.target.$ ++ } } , "++" ) ,
		ef.button ( { passive : { click : () => vm.target.$ *= 13 } } , "*= 13" ) ,
		Num ( vm.target ) ,
	) ;

	const Num = ( v : dd.text ) => ef.span
	(
		{ style : { minWidth : "7em" , background : "hsl( 45 , 3% , 97% )" , padding : "0.3ex  1ex" , textAlign : "left" } } ,
		v
	) ;

	const B = ( title : dd.text , op : () => void ) => ef.button ( { passive : { click : op } } , title ) ;

	const Quest = () =>
	{
		const num = ease ( 0 ) ;
		const str = ease ( "****" ) ;
		const bool_t = ease < boolean > ( false ) ;
		const row = ease < number [] > ( [ 5 , 6 , 7 ] ) ;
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
				...row.renn.els.map ( ( m , i ) => Input ( { title : `map ${ i }` , target : m } ) ) ,
			) ,
			ef.div
			(
				{ class : "GC" } ,
				ef.h3 ( "each ( row )" ),
				ef.div
				(
					{ class : "GR" } ,
					B ( "Clear" , () => row.clear () ) ,
					B ( "+N" , () => row.add ( rnd ( 20 ) ) ) ,
					Num ( row.length ) ,
				) ,
				each
				(
					row.renn ,
					( e , o ) => ef.li ( Input ( { title :`each ${ o.$ }` , target : e } ) )
				) ,
				ef.div ( { class : "GR" } , "Next" ) ,
			) ,
			ef.div
			(
				{ class: "GC" } ,
				each ( row.renn , ( e , o ) => Ord ( o ) ) ,
			) ,			
		) ;
	} ;

	const Ord = ( o : Order < st.num > ) =>
	{
		return ef.div
		(
			{ class : "GR" } ,
			B ( "D" , () => o.delete () ) ,
			Num ( o.target ) ,
		) ;
	}

	const rnd = ( n : number ) : number => Math.floor ( Math.random () * n ) ;
}

export const main = () : Element =>
{
	return VC.App (  ) ;
}
