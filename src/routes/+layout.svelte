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

<a class="source" href="https://github.com/jwklong/mess" target="_blank">view source</a>

<style>
	:global(:root) {
		background-color: #333;
		color: #fff;
		font-size: 1.7vmin;
	}

	:global(*) {
		font-family: 'Rubik', sans-serif;
	}

    .source {
        position: absolute;
        left: 0.5rem;
        bottom: 0.25rem;
        font-size: 1rem;
        color: #888;
        text-decoration: none;
        font-weight: 400;
    }
</style>