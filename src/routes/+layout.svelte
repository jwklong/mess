<script>
	let { children } = $props();

	import Icon from "#lib/client/assets/icon.svg";
</script>

<svelte:head>
	<title>mess</title>
	<link rel="shortcut icon" href={Icon} type="image/x-icon">

	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous">
	<link href="https://fonts.googleapis.com/css2?family=Rubik:ital,wght@0,300..900;1,300..900&display=swap" rel="stylesheet">
</svelte:head>

{@render children()}

<style>
	:global(:root) {
		background-color: #333;
		color: #fff;
	}

	:global(*) {
		font-family: 'Rubik', sans-serif;
	}
</style>