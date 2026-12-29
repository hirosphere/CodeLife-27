import { dom , ef , sf , mf, each , key , Renn , ud , Element } from "../meh/index.js" ;
import * as ct from "./col-tree.js" ;
import * as dyncol from "./dyn-ref.js" ;
import * as eq from "./ease-quest.js" ;
import * as lsel from "./listsel.js" ;
import { EvalApp } from "./eval.js" ;

const log = console.log ;

console.log ( "Meh.27.A  Quest 1.1" ) ;

const eid = ( id :string ) : globalThis.Element | null => document.getElementById ( id ) ;

const body = document.body ;
const arts = document.getElementById ( "arts" ) ;

const q2 = () : void =>
{
	const r = ef.article
	(
		{ class : "GC pink" } ,
		ef.h2 ( {} , "2.element factory" ) ,
		ef.div
		(
			{ class : "GR" } ,
			"### " ,
			12345 ,
			each ( new Renn ( [ 1 , 2 , 3 ] , ud ) , e => ef.span ( e ) ) ,
			key () ,
			"*...*.*.***.."
		) ,
		ef.div
		(
			{ class : "GR" } ,
			123454 ,
			ef.button ( { passive : { click : () => r.dispose () } } , "押す" )
		) ,
	) ;

	arts && r.build ( arts ) ;
}

const q1 = () : void =>
{
	const e = document.getElementById ( "1.content" ) ;

	const disposes : ( () => void ) [] = [] ;

	const create = () : void =>
	{
		const decl : dom.dd.element < any > =
		{
			ns : "" ,
			type : "div" ,
			spec : { class : "GC" } ,
			parts :
			[
				"心地よい、タイプセーフ。" ,
				"その、ユーザビリティを、あなたに。" ,
				new dom.Element ( { ns : "" , type : "a" ,  parts : [ "サイトへ" ] } ) ,
			]
		}

		const mel = new dom.Element ( decl ) ;

		e && mel.build ( e ) ;

		disposes.push ( () => mel.dispose () ) ;
	}

	create () ;

	eid ( "1.create" )?.addEventListener ( "click" , create ) ;
	eid ( "1.dispose" )?.addEventListener ( "click" , () => disposes.forEach ( op => op () ) ) ;
}

if ( arts )
{
	EvalApp () .build ( arts ) ;
	lsel.vc.App1 () .build ( arts ) ;
	eq.main () .build ( arts ) ;
	dyncol.main ( arts ) ;
	ct.main () .build ( arts ) ;
}

q2 () ;
q1 () ;
