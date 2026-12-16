export async function onRequestPost( { request, env } ) {
	let body;
	try {
		body = await request.json();
	} catch ( error ) {
		return json( { success: false, message: 'Invalid request.' }, 400 );
	}

	const name = String( body.name || '' ).trim().replace( /[\r\n]+/g, ' ' ).slice( 0, 100 );
	const email = String( body.email || '' ).trim().slice( 0, 200 );
	const message = String( body.message || '' ).trim().slice( 0, 5000 );
	const botcheck = String( body.botcheck || '' );

	if ( botcheck ) {
		return json( { success: true }, 200 );
	}

	if ( ! name || ! /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test( email ) || ! message ) {
		return json( { success: false, message: 'Please fill in your name, a valid email and a message.' }, 400 );
	}

	if ( ! env.RESEND_API_KEY ) {
		return json( { success: false, message: 'Email is not configured yet. Please try again later.' }, 503 );
	}

	const response = await fetch( 'https://api.resend.com/emails', {
		method: 'POST',
		headers: {
			'Authorization': 'Bearer ' + env.RESEND_API_KEY,
			'Content-Type': 'application/json',
			'Accept': 'application/json'
		},
		body: JSON.stringify( {
			from: env.CONTACT_FROM || 'onboarding@resend.dev',
			to: [ env.CONTACT_TO || 'ghostfreak3344@gmail.com' ],
			reply_to: email,
			subject: 'New contact message - 44xtools from ' + name,
			text: 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message
		} )
	} );

	if ( ! response.ok ) {
		console.error( 'Resend error', response.status, await response.text() );
		return json( { success: false, message: 'Could not send your message. Please try again.' }, 502 );
	}

	return json( { success: true }, 200 );
}

function json( data, status = 200 ) {
	return new Response( JSON.stringify( data ), {
		status,
		headers: { 'Content-Type': 'application/json' }
	} );
}
